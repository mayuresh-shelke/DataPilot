
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";

import {
  LayoutDashboard,
  Database,
  Bot,
  ShieldCheck,
  Menu,
  X,
  LogOut,
} from "lucide-react";

import { useCopilot } from "../../context/useCopilot";
import { logoutDemo } from "../../utils/auth";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/datasets", label: "Datasets", icon: Database },
  { to: "/copilot", label: "AI Copilot", icon: Bot },
  {
    to: "/approvals",
    label: "Decisions & Approvals",
    icon: ShieldCheck,
    showPending: true,
  },
];

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
        <Bot className="h-5 w-5" />
      </div>

      <div className="leading-tight">
        <p className="text-base font-semibold text-slate-900">
          DataPilot
        </p>
        <p className="text-[11px] text-slate-500">
          Retail Intelligence
        </p>
      </div>
    </div>
  );
}

function AppLayout() {
  const [open, setOpen] = useState(false);

  const { pending } = useCopilot();
  const navigate = useNavigate();

  function handleLogout() {
    logoutDemo();
    setOpen(false);
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Brand />
      </header>

      {/* Mobile overlay */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >

        {/* Brand header */}
        <div className="flex items-center justify-between px-5 py-5">
          <Brand />

          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />

                <span className="flex-1">
                  {item.label}
                </span>

                {item.showPending && pending.length > 0 && (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {pending.length}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-slate-200 px-4 py-4">

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Sign out
          </button>

          <div className="mt-3 px-1 text-[11px] text-slate-400">
            DataPilot · Data &amp; Decision Automation
          </div>

        </div>
      </aside>

      {/* Main content */}
      <main className="lg:pl-64">
        <Outlet />
      </main>

    </div>
  );
}

export default AppLayout;
