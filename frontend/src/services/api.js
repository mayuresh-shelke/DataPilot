import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const sendChatMessage = async (message, previousResponseId = null) => {
  const payload = { message };
  if (previousResponseId) {
    payload.previous_response_id = previousResponseId;
  }
  const response = await api.post("/api/chat", payload);
  return response.data;
};

export const submitToolApproval = async ({
  previousResponseId,
  approvalRequestId,
  approve,
  reason = null,
}) => {
  const payload = {
    previous_response_id: previousResponseId,
    approval_request_id: approvalRequestId,
    approve,
  };
  if (!approve && reason) {
    payload.reason = reason;
  }
  const response = await api.post("/api/approve", payload);
  return response.data;
};

export default api;