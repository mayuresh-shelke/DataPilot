import { createContext } from "react";

// Holds the shared AI Copilot session (messages, pending approvals, decision
// history). The provider lives in CopilotProvider.jsx and the hook in
// useCopilot.js so each file exports only one kind of thing.
export const CopilotContext = createContext(null);
