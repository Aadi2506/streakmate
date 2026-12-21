import { createContext, useContext } from "react";

export const AppContext = createContext(null);

export function useAppSession() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppSession must be used within ProtectedAppLayout");
  }
  return context;
}
