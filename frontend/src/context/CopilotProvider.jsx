import { useCallback, useMemo, useState } from "react";
import { sendChatMessage, submitToolApproval } from "../services/api";
import { parseApprovalArguments } from "../lib/approvals";
import { CopilotContext } from "./copilotContext";

const DEFAULT_REJECT_REASON = "Operator rejected action in DataPilot UI.";

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  content:
    "Hello! I am DataPilot, your retail operations AI agent. Ask me about store inventory, stockout rates, or restock purchase orders.",
};

let idCounter = 0;
const nextId = () => `${Date.now()}-${++idCounter}`;

function errorText(err, fallback) {
  return err?.response?.data?.detail || err?.message || fallback;
}

function toPendingList(data) {
  return (data.approvals || []).map((approval) => ({
    ...approval,
    // Each approval is answered against the response that raised it.
    responseId: data.response_id,
  }));
}

/**
 * Session state shared by the AI Copilot page, the Decisions & Approvals page
 * and the Dashboard. Everything here comes from /api/chat and /api/approve
 * responses in the current browser session; nothing is persisted.
 *
 * A decision is added to the history only AFTER /api/approve returns
 * successfully (or fails, in which case it is recorded as "unconfirmed").
 */
export default function CopilotProvider({ children }) {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [responseId, setResponseId] = useState(null);
  const [pending, setPending] = useState([]);
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(false);

  const pushMessage = useCallback((message) => {
    setMessages((prev) => [...prev, { id: nextId(), ...message }]);
  }, []);

  const sendMessage = useCallback(
    async (text) => {
      const prompt = (text ?? "").trim();
      if (!prompt || loading || pending.length > 0) return;

      pushMessage({ role: "user", content: prompt });
      setLoading(true);

      try {
        const data = await sendChatMessage(prompt, responseId);
        setResponseId(data.response_id ?? null);

        if (data.status === "requires_approval" && data.approvals?.length > 0) {
          setPending(toPendingList(data));
        } else {
          setPending([]);
          if (data.reply) {
            pushMessage({ role: "assistant", content: data.reply });
          }
        }
      } catch (err) {
        pushMessage({
          role: "assistant",
          content: `Error: ${errorText(err, "Failed to reach backend.")}`,
          isError: true,
        });
      } finally {
        setLoading(false);
      }
    },
    [loading, pending.length, responseId, pushMessage]
  );

  const decide = useCallback(
    async (approval, approve, reason) => {
      if (loading) return;

      const finalReason = approve
        ? null
        : reason?.trim() || DEFAULT_REJECT_REASON;
      const args = parseApprovalArguments(approval.arguments);
      const others = pending.filter(
        (p) => p.approval_request_id !== approval.approval_request_id
      );

      const baseRecord = {
        id: nextId(),
        at: new Date().toISOString(),
        toolName: approval.tool_name,
        serverLabel: approval.server_label,
        args,
        rawArguments: approval.arguments,
        reason: finalReason,
      };

      setLoading(true);

      try {
        const data = await submitToolApproval({
          previousResponseId: approval.responseId,
          approvalRequestId: approval.approval_request_id,
          approve,
          reason: finalReason,
        });

        // The backend accepted the decision (HTTP 2xx). Only now is it logged.
        setDecisions((prev) => [
          {
            ...baseRecord,
            decision: approve ? "approved" : "rejected",
            outcome: data.reply || null,
          },
          ...prev,
        ]);
        pushMessage({
          role: "system",
          content: `${approve ? "Approved" : "Rejected"} (backend confirmed): ${approval.tool_name}`,
        });

        setResponseId(data.response_id ?? null);

        const nextPending =
          data.status === "requires_approval" ? toPendingList(data) : [];
        setPending(nextPending);

        if (data.reply) {
          pushMessage({ role: "assistant", content: data.reply });
        }

        // The backend answers one approval per call. If other requests from
        // the same response were not re-listed, tell the operator rather than
        // silently dropping them.
        if (nextPending.length === 0 && others.length > 0) {
          pushMessage({
            role: "system",
            content: `${others.length} other approval request(s) from the earlier response were not carried forward by the backend (${others
              .map((o) => o.tool_name)
              .join(", ")}). Ask the agent again if they are still needed.`,
          });
        }
      } catch (err) {
        const detail = errorText(err, "Approval request failed.");
        setDecisions((prev) => [
          { ...baseRecord, decision: "unconfirmed", outcome: detail },
          ...prev,
        ]);
        // Same as the original behaviour: clear pending so a possibly-applied
        // approval is not submitted twice. The operator should verify first.
        setPending([]);
        pushMessage({
          role: "assistant",
          content: `Error: ${detail}. The outcome of this decision is unconfirmed, so please verify before retrying.`,
          isError: true,
        });
      } finally {
        setLoading(false);
      }
    },
    [loading, pending, pushMessage]
  );

  const value = useMemo(
    () => ({
      messages,
      responseId,
      pending,
      decisions,
      loading,
      sendMessage,
      decide,
    }),
    [messages, responseId, pending, decisions, loading, sendMessage, decide]
  );

  return (
    <CopilotContext.Provider value={value}>{children}</CopilotContext.Provider>
  );
}
