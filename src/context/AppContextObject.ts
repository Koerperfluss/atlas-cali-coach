import { createContext } from "react";
import type { AppState } from "./AppTypes";

export const AppContext = createContext<AppState | null>(null);
