import { useState } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Loader2,
  Terminal,
} from "lucide-react";
import {
  parseApprovalArguments,
  toolLabel,
  formatKey,
  formatValue,
} from "../../lib/approvals";

/**
 * One human-in-the-loop approval request raised by the AI agent.
 * `onDecide(approve, reason)` must call the backend; this component never
 * assumes the decision succeeded.
 */
function ApprovalCard({ approval, loading, onDecide }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [showRaw, setShowRaw] = useState(false);
  const [busy, setBusy] = useState(false);

  // `busy` marks only this card as the one being submitted; `loading` (from
  // the shared session) disables every card while any request is in flight.
  const submit = async (approve, rejectReason) => {
    setBusy(true);
    try {
      await onDecide(approve, rejectReason);
    } finally {
      setBusy(false);
    }
  };

  const args = parseApprovalArguments(approval.arguments);
  const entries = args ? Object.entries(args) : [];

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50/60 p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

        <div className="w-full min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-amber-900">
                Human approval required: {toolLabel(approval.tool_name)}
              </h3>
              <p className="text-xs text-amber-800">
                The AI agent wants to run{" "}
                <span className="font-mono font-semibold">
                  {approval.tool_name}
                </span>{" "}
                on{" "}
                <span className="font-mono font-semibold">
                  {approval.server_label}
                </span>
                . Nothing has been executed yet.
              </p>
            </div>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200">
              AI proposal · not database-verified
            </span>
          </div>

          {entries.length > 0 ? (
            <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-amber-200 bg-amber-200 sm:grid-cols-2">
              {entries.map(([key, value]) => (
                <div key={key} className="bg-white px-3 py-2">
                  <dt className="text-[11px] font-medium capitalize text-slate-500">
                    {formatKey(key)}
                  </dt>
                  <dd className="break-words text-sm font-semibold text-slate-900">
                    {formatValue(value)}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-amber-200 bg-white p-3 font-mono text-[11px] text-slate-700">
              {formatValue(approval.arguments)}
            </pre>
          )}

          {entries.length > 0 && (
            <div>
              <button
                type="button"
                onClick={() => setShowRaw((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-800 underline-offset-2 hover:underline"
              >
                <Terminal className="h-3.5 w-3.5" />
                {showRaw ? "Hide raw request" : "View raw request"}
              </button>
              {showRaw && (
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-slate-900 p-3 font-mono text-[11px] text-slate-300">
                  {formatValue(approval.arguments)}
                </pre>
              )}
            </div>
          )}

          {rejecting && (
            <div className="space-y-1.5">
              <label
                htmlFor={`reason-${approval.approval_request_id}`}
                className="text-xs font-medium text-slate-700"
              >
                Reason for rejection (sent to the agent)
              </label>
              <textarea
                id={`reason-${approval.approval_request_id}`}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
                maxLength={300}
                placeholder="Optional. For example: quantity too high for this store."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {!rejecting ? (
              <>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => submit(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Approve &amp; Execute
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setRejecting(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => submit(false, reason)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  Confirm rejection
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setRejecting(false)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              </>
            )}
          </div>

          <p className="text-[11px] text-amber-800/80">
            The decision is sent to the backend. The result is shown only after
            the backend responds.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ApprovalCard;
