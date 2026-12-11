import { useContext } from "react";
import { CopilotContext } from "./copilotContext";

export function useCopilot() {
  const ctx = useContext(CopilotContext);
  if (!ctx) {
    throw new Error("useCopilot must be used inside <CopilotProvider>.");
  }
  return ctx;
}
