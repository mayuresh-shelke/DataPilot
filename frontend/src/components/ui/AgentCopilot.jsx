import { useState } from "react";
import {
  Bot,
  User,
  Send,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Loader2,
  Terminal,
} from "lucide-react";
import { sendChatMessage, submitToolApproval } from "../../services/api";

const SAMPLE_PROMPTS = [
  "Show top 5 stores with Out of Stock items",
  "Check our current Stockout Rate by store",
  "Recall saved operational memory rules",
];

function AgentCopilot() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I am DataPilot, your retail operations AI agent. Ask me about store inventory, stockout rates, or restock purchase orders.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [responseId, setResponseId] = useState(null);
  const [pendingApproval, setPendingApproval] = useState(null);

  const handleBackendResponse = (data) => {
    setResponseId(data.response_id);

    if (data.status === "requires_approval" && data.approvals?.length > 0) {
      setPendingApproval({
        responseId: data.response_id,
        approval: data.approvals[0],
      });
    } else {
      setPendingApproval(null);
      if (data.reply) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply },
        ]);
      }
    }
  };

  const handleSend = async (textToSend) => {
    const prompt = (textToSend ?? input).trim();
    if (!prompt || loading || pendingApproval) return;

    setMessages((prev) => [...prev, { role: "user", content: prompt }]);
    setInput("");
    setLoading(true);

    try {
      const data = await sendChatMessage(prompt, responseId);
      handleBackendResponse(data);
    } catch (err) {
      const errMsg =
        err.response?.data?.detail || err.message || "Failed to reach backend.";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${errMsg}`, isError: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (approve) => {
    if (!pendingApproval || loading) return;

    const current = pendingApproval;
    setLoading(true);

    setMessages((prev) => [
      ...prev,
      {
        role: "system",
        content: approve
          ? `Approved tool execution: ${current.approval.tool_name}`
          : `Rejected tool execution: ${current.approval.tool_name}`,
      },
    ]);

    try {
      const data = await submitToolApproval({
        previousResponseId: current.responseId,
        approvalRequestId: current.approval.approval_request_id,
        approve,
        reason: approve ? null : "Operator rejected action in DataPilot UI.",
      });
      handleBackendResponse(data);
    } catch (err) {
      const errMsg =
        err.response?.data?.detail || err.message || "Approval request failed.";
      setPendingApproval(null);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${errMsg}`, isError: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col rounded-xl border bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              DataPilot AI Copilot
            </h2>
            <p className="text-xs text-slate-500">
              Powered by Adaption Inference Stack &amp; Human-in-the-Loop Governance
            </p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          HITL Guard Active
        </span>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2 border-b bg-slate-50 px-6 py-3">
        {SAMPLE_PROMPTS.map((sample) => (
          <button
            key={sample}
            type="button"
            disabled={loading || Boolean(pendingApproval)}
            onClick={() => handleSend(sample)}
            className="rounded-full border bg-white px-3 py-1 text-xs text-slate-600 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
          >
            {sample}
          </button>
        ))}
      </div>

      {/* Message Feed */}
      <div className="max-h-[420px] min-h-[280px] space-y-4 overflow-y-auto p-6">
        {messages.map((msg, idx) => {
          if (msg.role === "system") {
            return (
              <div
                key={idx}
                className="text-center text-xs font-medium text-slate-400"
              >
                — {msg.content} —
              </div>
            );
          }

          const isUser = msg.role === "user";
          return (
            <div
              key={idx}
              className={`flex items-start gap-3 ${
                isUser ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  isUser
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {isUser ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>

              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "bg-blue-600 text-white"
                    : msg.isError
                    ? "border border-red-200 bg-red-50 text-red-700"
                    : "bg-slate-100 text-slate-800"
                }`}
              >
                {msg.content}
              </div>
            </div>
          );
        })}

        {/* Human-in-the-Loop Approval Card */}
        {pendingApproval && (
          <div className="rounded-xl border-2 border-amber-300 bg-amber-50/70 p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
              <div className="w-full space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-amber-900">
                    Human Approval Required
                  </h3>
                  <p className="text-xs text-amber-800">
                    The AI agent wants to execute an MCP tool on{" "}
                    <span className="font-mono font-semibold">
                      {pendingApproval.approval.server_label}
                    </span>
                    :
                  </p>
                </div>

                <div className="rounded-lg border border-amber-200 bg-slate-900 p-3 text-xs text-slate-100">
                  <div className="mb-1 flex items-center gap-1.5 text-amber-400">
                    <Terminal className="h-3.5 w-3.5" />
                    <span className="font-mono font-semibold">
                      {pendingApproval.approval.tool_name}
                    </span>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11px] text-slate-300">
                    {pendingApproval.approval.arguments}
                  </pre>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleDecision(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve &amp; Execute
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleDecision(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            <span>DataPilot is processing with Adaption Stack...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-3 border-t p-4"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading || Boolean(pendingApproval)}
          placeholder={
            pendingApproval
              ? "Please Approve or Reject the pending action above first..."
              : "Ask DataPilot about inventory, sales, or restock orders..."
          }
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading || Boolean(pendingApproval)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          Send
        </button>
      </form>
    </div>
  );
}

export default AgentCopilot;