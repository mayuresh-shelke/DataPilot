import { Link } from "react-router";
import { Bot, ShieldCheck, History, Info } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import { EmptyState, LoadingState } from "../components/common/StateViews";
import ApprovalCard from "../components/approvals/ApprovalCard";
import { useCopilot } from "../context/useCopilot";
import { toolLabel, formatTime, formatKey, formatValue } from "../lib/approvals";

const DECISION_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  unconfirmed: "bg-amber-50 text-amber-800 ring-amber-200",
};

const DECISION_LABELS = {
  approved: "Approved",
  rejected: "Rejected",
  unconfirmed: "Unconfirmed (backend error)",
};

function summarizeArgs(args, raw) {
  if (args && Object.keys(args).length > 0) {
    return Object.entries(args)
      .map(([k, v]) => `${formatKey(k)}: ${formatValue(v)}`)
      .join(" · ");
  }
  return formatValue(raw);
}

function Approvals() {
  const { pending, decisions, loading, decide } = useCopilot();

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <PageHeader
        title="Decisions & Approvals"
        description="Review actions proposed by the AI agent before anything is executed. Approve or reject each request; the decision is sent to the backend and logged here only after it responds."
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p>
          Requests appear here when the AI Copilot proposes a protected action,
          such as creating a purchase order. This page shows the current
          browser session only. A persistent approval history needs a backend
          endpoint that is not available yet.
        </p>
      </div>

      {/* Pending */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-blue-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Pending approvals
          </h2>
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
            {pending.length}
          </span>
        </div>

        {pending.length > 0 ? (
          <div className="space-y-4">
            {pending.map((approval) => (
              <ApprovalCard
                key={approval.approval_request_id}
                approval={approval}
                loading={loading}
                onDecide={(approve, reason) =>
                  decide(approval, approve, reason)
                }
              />
            ))}
          </div>
        ) : loading ? (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <LoadingState label="Waiting for the backend…" />
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <EmptyState
              icon={ShieldCheck}
              title="No pending approvals"
              description="Ask the AI Copilot to propose a restock order and it will appear here for your decision."
              action={
                <Link
                  to="/copilot"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <Bot className="h-4 w-4" />
                  Open AI Copilot
                </Link>
              }
            />
          </div>
        )}
      </section>

      {/* History */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-blue-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Decision history (this session)
          </h2>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {decisions.length === 0 ? (
            <EmptyState
              icon={History}
              title="No decisions yet"
              description="Approvals and rejections confirmed by the backend will be listed here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Time</th>
                    <th className="px-4 py-3 font-medium">Action</th>
                    <th className="px-4 py-3 font-medium">Proposed details</th>
                    <th className="px-4 py-3 font-medium">Decision</th>
                    <th className="px-4 py-3 font-medium">Reason / AI reply</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {decisions.map((d) => (
                    <tr
                      key={d.id}
                      className="align-top transition-colors hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                        {formatTime(d.at)}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {toolLabel(d.toolName)}
                      </td>
                      <td className="max-w-xs break-words px-4 py-3 text-slate-600">
                        {summarizeArgs(d.args, d.rawArguments)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${
                            DECISION_STYLES[d.decision]
                          }`}
                        >
                          {DECISION_LABELS[d.decision]}
                        </span>
                      </td>
                      <td className="max-w-sm px-4 py-3 text-xs text-slate-600">
                        {d.decision === "rejected" && d.reason && (
                          <p className="mb-1">
                            <span className="font-medium text-slate-700">
                              Reason:{" "}
                            </span>
                            {d.reason}
                          </p>
                        )}
                        {d.outcome && (
                          <p className="line-clamp-3 whitespace-pre-wrap">
                            <span className="font-medium text-slate-700">
                              {d.decision === "unconfirmed"
                                ? "Error: "
                                : "AI reply: "}
                            </span>
                            {d.outcome}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <p className="text-xs text-slate-400">
          Stored in this browser session only and cleared on refresh. The AI
          reply is text generated by the agent, not a direct database record.
        </p>
      </section>
    </div>
  );
}

export default Approvals;
