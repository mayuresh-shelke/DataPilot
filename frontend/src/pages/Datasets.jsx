import { useCallback, useEffect, useState } from "react";
import { Database, RefreshCw, Search } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import { EmptyState } from "../components/common/StateViews";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://datapilot-backend-u1em.onrender.com";

const TABLES = [
  { id: "retail_inventory", label: "Retail Inventory" },
  { id: "retail_sales", label: "Retail Sales" },
  { id: "purchase_orders", label: "Purchase Orders (HITL)" },
];

function Datasets() {
  const [selectedTable, setSelectedTable] = useState("retail_inventory");
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTableChange = useCallback((tableId) => {
    setLoading(true);
    setError("");
    setSelectedTable(tableId);
  }, []);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setError("");
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDataset() {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/datasets?table=${encodeURIComponent(selectedTable)}&limit=100`,
          { signal: controller.signal }
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.detail || `Server returned ${res.status}`);
        }
        setColumns(data?.columns || []);
        setRows(data?.rows || []);
        setError("");
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err?.message || "Unable to load dataset from backend.");
          setColumns([]);
          setRows([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDataset();
    return () => controller.abort();
  }, [selectedTable, refreshKey]);

  const filteredRows = rows.filter((row) =>
    search.trim() === ""
      ? true
      : Object.values(row).some((val) =>
          String(val ?? "")
            .toLowerCase()
            .includes(search.toLowerCase())
        )
  );

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <PageHeader
        title="Datasets"
        description="Explore live PostgreSQL products, inventory, sales, and purchase orders across Division, Category, Subcategory, Segment and SKU."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {TABLES.map((t) => (
            <button
              key={t.id}
              onClick={() => handleTableChange(t.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                selectedTable === t.id
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter rows, SKU, Store..."
              className="rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:outline-none"
            />
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            title="Refresh dataset"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading live PostgreSQL records from {selectedTable}...
          </div>
        ) : error ? (
          <EmptyState
            icon={Database}
            title="Could not load dataset"
            description={error}
          />
        ) : filteredRows.length === 0 ? (
          <EmptyState
            icon={Database}
            title="No records found"
            description="No rows matched your current filter or this table is currently empty."
          />
        ) : (
          <>
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredRows.length}
              </span>{" "}
              records from{" "}
              <span className="font-mono text-slate-700">{selectedTable}</span>
            </div>
            <div className="max-h-[540px] overflow-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="sticky top-0 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    {columns.map((col) => (
                      <th key={col} className="whitespace-nowrap px-4 py-3">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80">
                      {columns.map((col) => (
                        <td
                          key={col}
                          className="whitespace-nowrap px-4 py-2.5 text-slate-700"
                        >
                          {row[col] !== null && row[col] !== undefined
                            ? String(row[col])
                            : "—"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Datasets;