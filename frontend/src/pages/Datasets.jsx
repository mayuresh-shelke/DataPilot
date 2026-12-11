
import { useCallback, useEffect, useState } from "react";
import { Database, RefreshCw, Search } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import { EmptyState } from "../components/common/StateViews";

// Backend configuration
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://datapilot-backend-u1em.onrender.com"
).replace(/\/$/, "");

// Available datasets
const TABLES = [
  { id: "retail_inventory", label: "Retail Inventory" },
  { id: "retail_sales", label: "Retail Sales" },
  { id: "purchase_orders", label: "Purchase Orders (HITL)" },
];

// Demo fallback data
const FALLBACK_DATASETS = {
  retail_inventory: {
    columns: [
      "SKU", "Store", "Category",
      "Stock On Hand", "Reorder Point", "Stock Status"
    ],
    rows: [
      {
        SKU: "PROD-175308",
        Store: "STR-1253",
        Category: "Beverages",
        "Stock On Hand": 42,
        "Reorder Point": 50,
        "Stock Status": "Low Stock"
      },
      {
        SKU: "PROD-192041",
        Store: "STR-1253",
        Category: "Dairy",
        "Stock On Hand": 185,
        "Reorder Point": 60,
        "Stock Status": "Healthy"
      },
      {
        SKU: "PROD-148920",
        Store: "STR-1088",
        Category: "Snacks",
        "Stock On Hand": 18,
        "Reorder Point": 45,
        "Stock Status": "Critical"
      },
      {
        SKU: "PROD-203911",
        Store: "STR-1104",
        Category: "Personal Care",
        "Stock On Hand": 94,
        "Reorder Point": 40,
        "Stock Status": "Healthy"
      }
    ]
  },

  retail_sales: {
    columns: [
      "Sale ID", "Date", "Store",
      "SKU", "Units Sold", "Revenue"
    ],
    rows: [
      {
        "Sale ID": "SAL-90412",
        Date: "2026-12-10",
        Store: "STR-1253",
        SKU: "PROD-175308",
        "Units Sold": 34,
        Revenue: 1292
      },
      {
        "Sale ID": "SAL-90413",
        Date: "2026-12-10",
        Store: "STR-1088",
        SKU: "PROD-148920",
        "Units Sold": 51,
        Revenue: 1785
      }
    ]
  },

  purchase_orders: {
    columns: [
      "PO ID", "Store", "SKU",
      "Order Qty", "Status", "Approved By"
    ],
    rows: [
      {
        "PO ID": "PO-2026-081",
        Store: "STR-1253",
        SKU: "PROD-175308",
        "Order Qty": 100,
        Status: "Approved",
        "Approved By": "Operations Manager"
      },
      {
        "PO ID": "PO-2026-082",
        Store: "STR-1088",
        SKU: "PROD-148920",
        "Order Qty": 150,
        Status: "Pending HITL",
        "Approved By": "Awaiting Approval"
      }
    ]
  }
};

export default function Datasets() {
  const [selectedTable, setSelectedTable] =
    useState("retail_inventory");

  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFallback, setIsFallback] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch selected dataset
  const loadDataset = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    setIsFallback(false);

    try {
      const params = new URLSearchParams({
        table: selectedTable,
        limit: "100"
      });

      const response = await fetch(
        `${API_BASE_URL}/api/datasets?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json"
          },
          signal
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail || `Backend error: ${response.status}`
        );
      }

      if (!Array.isArray(data?.rows) ||
          !Array.isArray(data?.columns)) {
        throw new Error("Invalid dataset response from backend.");
      }

      setColumns(data.columns);
      setRows(data.rows);

    } catch (err) {
      if (err.name === "AbortError") return;

      console.error("Dataset API Error:", err);

      const fallback = FALLBACK_DATASETS[selectedTable];

      if (fallback) {
        setColumns(fallback.columns);
        setRows(fallback.rows);
        setIsFallback(true);
      } else {
        setColumns([]);
        setRows([]);
      }

      setError(err.message || "Unable to connect to backend.");

    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, [selectedTable]);

  // Load dataset whenever table or refresh changes
  useEffect(() => {
    const controller = new AbortController();

    loadDataset(controller.signal);

    return () => controller.abort();
  }, [loadDataset, refreshKey]);

  // Switch dataset
  const handleTableChange = (tableId) => {
    setSearch("");
    setSelectedTable(tableId);
  };

  // Refresh dataset
  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  // Filter rows
  const filteredRows = rows.filter((row) =>
    search.trim() === "" ||
    Object.values(row).some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
  );

  return (
    <div className="space-y-6 p-6 lg:p-8">

      <PageHeader
        title="Datasets"
        description="Explore live PostgreSQL products, inventory, sales, and purchase orders across Division, Category, Subcategory, Segment and SKU."
      />

      {/* Dataset Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex flex-wrap gap-2">
          {TABLES.map((table) => (
            <button
              key={table.id}
              onClick={() => handleTableChange(table.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                selectedTable === table.id
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {table.label}
            </button>
          ))}
        </div>

        {/* Search and Refresh */}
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
            <RefreshCw
              className={`h-4 w-4 ${
                loading ? "animate-spin" : ""
              }`}
            />
          </button>

        </div>
      </div>

      {/* Dataset Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        {loading ? (

          <div className="p-12 text-center text-sm text-slate-500">
            Loading live PostgreSQL records from {selectedTable}...
          </div>

        ) : rows.length === 0 ? (

          <EmptyState
            icon={Database}
            title="Could not load dataset"
            description={error || "No records available."}
          />

        ) : (

          <>
            {/* Source Status */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-500">

              <span>
                Showing{" "}
                <strong className="text-slate-700">
                  {filteredRows.length}
                </strong>{" "}
                records from{" "}
                <span className="font-mono text-slate-700">
                  {selectedTable}
                </span>
              </span>

              <span className={isFallback ? "text-amber-600" : "text-emerald-600"}>
                {isFallback ? "Demo Snapshot" : "Live PostgreSQL"}
              </span>

            </div>

            {error && (
              <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-700">
                Backend unavailable: {error}. Displaying demo data.
              </div>
            )}

            {filteredRows.length === 0 ? (

              <div className="p-12 text-center text-sm text-slate-500">
                No records match your search.
              </div>

            ) : (

              <div className="max-h-[540px] overflow-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">

                  <thead className="sticky top-0 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <tr>
                      {columns.map((column) => (
                        <th
                          key={column}
                          className="whitespace-nowrap px-4 py-3"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 bg-white">

                    {filteredRows.map((row, index) => (
                      <tr
                        key={index}
                        className="hover:bg-slate-50/80"
                      >
                        {columns.map((column) => (
                          <td
                            key={column}
                            className="whitespace-nowrap px-4 py-2.5 text-slate-700"
                          >
                            {row[column] !== null &&
                            row[column] !== undefined
                              ? String(row[column])
                              : "—"}
                          </td>
                        ))}
                      </tr>
                    ))}

                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
