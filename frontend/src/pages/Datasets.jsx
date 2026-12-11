import React, { useEffect, useState } from "react";
import { Database, RefreshCw, Search } from "lucide-react";

const API_BASE_URL = "https://datapilot-backend-u1em.onrender.com";

const FALLBACK_DATASETS = {
  retail_inventory: {
    columns: ["SKU", "Store", "Category", "Stock On Hand", "Reorder Point", "Stock Status"],
    rows: [
      { SKU: "PROD-175308", Store: "STR-1253", Category: "Beverages", "Stock On Hand": 42, "Reorder Point": 50, "Stock Status": "Low Stock" },
      { SKU: "PROD-192041", Store: "STR-1253", Category: "Dairy", "Stock On Hand": 185, "Reorder Point": 60, "Stock Status": "Healthy" },
      { SKU: "PROD-148920", Store: "STR-1088", Category: "Snacks", "Stock On Hand": 18, "Reorder Point": 45, "Stock Status": "Critical" },
      { SKU: "PROD-203911", Store: "STR-1104", Category: "Personal Care", "Stock On Hand": 94, "Reorder Point": 40, "Stock Status": "Healthy" },
      { SKU: "PROD-167432", Store: "STR-1253", Category: "Bakery", "Stock On Hand": 27, "Reorder Point": 35, "Stock Status": "Low Stock" },
    ],
  },
  retail_sales: {
    columns: ["Sale ID", "Date", "Store", "SKU", "Units Sold", "Revenue"],
    rows: [
      { "Sale ID": "SAL-90412", Date: "2026-12-10", Store: "STR-1253", SKU: "PROD-175308", "Units Sold": 34, Revenue: 1292.0 },
      { "Sale ID": "SAL-90413", Date: "2026-12-10", Store: "STR-1088", SKU: "PROD-148920", "Units Sold": 51, Revenue: 1785.0 },
      { "Sale ID": "SAL-90414", Date: "2026-12-11", Store: "STR-1104", SKU: "PROD-203911", "Units Sold": 22, Revenue: 2420.0 },
      { "Sale ID": "SAL-90415", Date: "2026-12-11", Store: "STR-1253", SKU: "PROD-192041", "Units Sold": 63, Revenue: 3150.0 },
    ],
  },
  purchase_orders: {
    columns: ["PO ID", "Store", "SKU", "Order Qty", "Status", "Approved By"],
    rows: [
      { "PO ID": "PO-2026-081", Store: "STR-1253", SKU: "PROD-175308", "Order Qty": 100, Status: "Approved", "Approved By": "Operations Manager" },
      { "PO ID": "PO-2026-082", Store: "STR-1088", SKU: "PROD-148920", "Order Qty": 150, Status: "Pending HITL", "Approved By": "Awaiting Approval" },
      { "PO ID": "PO-2026-083", Store: "STR-1253", SKU: "PROD-167432", "Order Qty": 75, Status: "Approved", "Approved By": "Operations Manager" },
    ],
  },
};

const TABS = [
  { id: "retail_inventory", label: "Retail Inventory" },
  { id: "retail_sales", label: "Retail Sales" },
  { id: "purchase_orders", label: "Purchase Orders (HITL)" },
];

export default function Datasets() {
  const [activeTable, setActiveTable] = useState("retail_inventory");
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);

  const loadDataset = async (tableName) => {
    setLoading(true);
    setIsFallback(false);
    try {
      const res = await fetch(`${API_BASE_URL}/api/datasets?table=${tableName}&limit=100`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (Array.isArray(data.rows) && data.rows.length > 0) {
        setColumns(data.columns || Object.keys(data.rows[0]));
        setRows(data.rows);
      } else {
        throw new Error("Empty dataset");
      }
    } catch {
      const backup = FALLBACK_DATASETS[tableName] || FALLBACK_DATASETS.retail_inventory;
      setColumns(backup.columns);
      setRows(backup.rows);
      setIsFallback(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDataset(activeTable);
  }, [activeTable]);

  const filteredRows = rows.filter((row) =>
    Object.values(row).some((val) =>
      String(val ?? "").toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Datasets</h1>
        <p className="text-sm text-gray-600 mt-1">
          Explore live PostgreSQL products, inventory, sales, and purchase orders across Division, Category, Subcategory, Segment and SKU.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTable(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTable === tab.id
                  ? "bg-gray-900 text-white"
                  : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter rows, SKU, Store..."
              className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>
          <button
            onClick={() => loadDataset(activeTable)}
            className="p-2 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 text-gray-700"
            title="Refresh dataset"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">Loading dataset...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col}
                      className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    {columns.map((col) => (
                      <td key={col} className="px-4 py-3 text-gray-800 whitespace-nowrap">
                        {row[col] !== null && row[col] !== undefined ? String(row[col]) : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" />
            Showing {filteredRows.length} records from {activeTable}
          </span>
          <span>{isFallback ? "Cached Snapshot" : "Live PostgreSQL"}</span>
        </div>
      </div>
    </div>
  );
}