import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  Store,
  Boxes,
  ChartColumn,
  Package,
  Activity,
  ShieldCheck,
  Bot,
  Info,
  History,
} from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/common/StateViews";
import { checkBackendHealth } from "../services/api";
import { useCopilot } from "../context/useCopilot";
import { toolLabel, formatTime } from "../lib/approvals";

// These metrics need read-only database endpoints that do not exist yet.
// They are shown as "Not connected" rather than estimated or simulated.
const PENDING_KPIS = [
  { title: "Total Stores", icon: Store },
  { title: "Total SKUs", icon: Boxes },
  { title: "Total Revenue", icon: ChartColumn },
  { title: "Low Stock Products", icon: Package },
];

const DECISION_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  unconfirmed: "bg-amber-50 text-amber-800 ring-amber-200",
};

const LOADING_HEALTH = { status: "loading", data: null, error: null };

function Dashboard() {
  const { pending, decisions } = useCopilot();
  const [health, setHealth] = useState(LOADING_HEALTH);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    checkBackendHealth()
      .then((data) => {
        if (!cancelled) setHealth({ status: "ready", data, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setHealth({
          status: "error",
          data: null,
          error:
            err?.response?.data?.detail ||
            err?.message ||
            "Backend is unreachable.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retryHealth = () => {
    setHealth(LOADING_HEALTH);
    setReloadKey((k) => k + 1);
  };

  const recentDecisions = decisions.slice(0, 5);

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <PageHeader
        title="Dashboard"
        description="Operational overview of the DataPilot retail intelligence platform."
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p>
          Store, SKU, revenue and stock figures will appear here once the
          backend exposes read-only data endpoints. Until then nothing is
          estimated or simulated. Everything below comes from the live backend
          or from your current session.
        </p>
      </div>

      {/* KPI cards: not connected yet */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PENDING_KPIS.map(({ title, icon: Icon }) => (
          <div
            key={title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{title}</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold text-slate-300">—</p>
            <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
              Not connected
            </span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Backend status: real data from GET /api/health */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
            <Activity className="h-4 w-4 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Backend status
            </h2>
          </div>

          {health.status === "loading" && (
            <LoadingState label="Contacting backend… the server may take a moment to wake up." />
          )}

          {health.status === "error" && (
            <ErrorState
              title="Backend unreachable"
              message={health.error}
              onRetry={retryHealth}
            />
          )}

          {health.status === "ready" && (
            <dl className="divide-y divide-slate-100 text-sm">
              <div className="flex items-center justify-between gap-4 px-5 py-3">
                <dt className="text-slate-500">Status</dt>
                <dd>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                      health.data?.status === "healthy"
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-amber-50 text-amber-800 ring-amber-200"
                    }`}
                  >
                    {health.data?.status ?? "unknown"}
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3">
                <dt className="text-slate-500">Service</dt>
                <dd className="font-medium text-slate-900">
                  {health.data?.service ?? "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3">
                <dt className="text-slate-500">AI model</dt>
                <dd className="break-all text-right font-mono text-xs text-slate-900">
                  {health.data?.model ?? "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3">
                <dt className="text-slate-500">MCP server</dt>
                <dd className="break-all text-right font-mono text-xs text-slate-900">
                  {health.data?.mcp_server ?? "—"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 px-5 py-3">
                <dt className="text-slate-500">Approval-protected tools</dt>
                <dd className="flex flex-wrap justify-end gap-1.5">
                  {(health.data?.hitl_protected_tools ?? []).length > 0
                    ? health.data.hitl_protected_tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700"
                        >
                          {tool}
                        </span>
                      ))
                    : "—"}
                </dd>
              </div>
            </dl>
          )}
        </section>

        {/* Pending approvals: this session */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Pending approvals
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              this session
            </span>
          </div>

          {pending.length > 0 ? (
            <div className="space-y-4 p-5">
              <p className="text-sm text-slate-600">
                <span className="text-2xl font-bold text-slate-900">
                  {pending.length}
                </span>{" "}
                action{pending.length === 1 ? "" : "s"} proposed by the AI agent{" "}
                {pending.length === 1 ? "is" : "are"} waiting for your decision.
              </p>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {pending.map((a) => (
                  <li
                    key={a.approval_request_id}
                    className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 ring-1 ring-amber-200"
                  >
                    {toolLabel(a.tool_name)}
                  </li>
                ))}
              </ul>
              <Link
                to="/approvals"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <ShieldCheck className="h-4 w-4" />
                Review approvals
              </Link>
            </div>
          ) : (
            <EmptyState
              icon={ShieldCheck}
              title="No pending approvals"
              description="Actions the AI agent proposes, such as purchase orders, will wait here for your decision."
              action={
                <Link
                  to="/copilot"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <Bot className="h-4 w-4" />
                  Ask the AI Copilot
                </Link>
              }
            />
          )}
        </section>
      </div>

      {/* Recent activity: this session */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Recent decisions
            </h2>
          </div>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            this session
          </span>
        </div>

        {recentDecisions.length === 0 ? (
          <EmptyState
            icon={History}
            title="No decisions yet"
            description="Approvals and rejections confirmed by the backend will be listed here. This list is not saved after you refresh the page."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentDecisions.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between gap-4 px-5 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {toolLabel(d.toolName)}
                  </p>
                  <p className="text-xs text-slate-500">{formatTime(d.at)}</p>
                </div>
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ${
                    DECISION_STYLES[d.decision]
                  }`}
                >
                  {d.decision}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
