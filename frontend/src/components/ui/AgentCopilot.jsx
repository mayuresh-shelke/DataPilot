import { useState } from "react";
import { Bot, User, Send, Loader2 } from "lucide-react";
import ApprovalCard from "../approvals/ApprovalCard";
import { useCopilot } from "../../context/useCopilot";

const SAMPLE_PROMPTS = [
  "Show top 5 stores with Out of Stock items",
  "Check our current Stockout Rate by store",
  "Recall saved operational memory rules",
];

function AgentCopilot() {
  // Conversation, pending approvals and the /api/chat + /api/approve calls
  // live in the shared CopilotProvider so the Approvals page sees the same
  // session.
  const { messages, loading, pending, sendMessage, decide } = useCopilot();
  const [input, setInput] = useState("");

  const blocked = loading || pending.length > 0;

  const handleSend = async (textToSend) => {
    const prompt = (textToSend ?? input).trim();
    if (!prompt || blocked) return;

    setInput("");
    await sendMessage(prompt);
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
            disabled={blocked}
            onClick={() => handleSend(sample)}
            className="rounded-full border bg-white px-3 py-1 text-xs text-slate-600 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
          >
            {sample}
          </button>
        ))}
      </div>

      {/* Message Feed */}
      <div className="max-h-[520px] min-h-[280px] space-y-4 overflow-y-auto p-6">
        {messages.map((msg) => {
          if (msg.role === "system") {
            return (
              <div
                key={msg.id}
                className="text-center text-xs font-medium text-slate-400"
              >
                — {msg.content} —
              </div>
            );
          }

          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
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

        {/* Human-in-the-Loop approvals (all pending requests, not just the first) */}
        {pending.map((approval) => (
          <ApprovalCard
            key={approval.approval_request_id}
            approval={approval}
            loading={loading}
            onDecide={(approve, reason) => decide(approval, approve, reason)}
          />
        ))}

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
          disabled={blocked}
          placeholder={
            pending.length > 0
              ? "Please Approve or Reject the pending action above first..."
              : "Ask DataPilot about inventory, sales, or restock orders..."
          }
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={!input.trim() || blocked}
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
