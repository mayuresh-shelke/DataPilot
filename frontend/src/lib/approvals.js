// Helpers for displaying human-in-the-loop approval requests.
// The backend returns `arguments` as a JSON string.

export function parseApprovalArguments(raw) {
  if (raw && typeof raw === "object") return raw;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

const TOOL_LABELS = {
  create_purchase_order: "Purchase order",
  save_agent_memory: "Save agent memory",
};

export function toolLabel(toolName) {
  return TOOL_LABELS[toolName] || toolName || "Unknown action";
}

export function formatKey(key) {
  return String(key).replace(/_/g, " ");
}

export function formatValue(value) {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export function formatTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
