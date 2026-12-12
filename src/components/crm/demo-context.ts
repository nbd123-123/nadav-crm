"use client";

import { createContext } from "react";

/** True inside the public demo: WhatsApp buttons must not open chats with the made-up numbers. */
export const DemoModeContext = createContext(false);

/** Id of the card to spotlight (the demo tour points at the lead it just added). */
export const HighlightContext = createContext<string | null>(null);
