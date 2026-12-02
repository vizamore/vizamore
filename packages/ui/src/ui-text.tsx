"use client";

// Words the shared controls say themselves (search boxes, calendars, chips).
// English by default; an app passes another language through UiTextProvider.

import { createContext, useContext, type ReactNode } from "react";

export type UiText = {
  close: string;
  search: string;
  clearSearch: string;
  selected: string;
  remove: string;
  removeFile: (name: string) => string;
  noMatches: string;
  done: string;
  phoneNumber: string;
  countryCode: string;
  countryOrCode: string;
  searchCountries: string;
  addDates: string;
  addDate: string;
  pickRange: string;
  months: readonly string[];
  nights: (n: number) => string;
  messages: string;
  writeToConsultant: string;
  writeToCustomer: string;
  writeOrAttach: string;
  attachUpTo: (n: number) => string;
  message: string;
  filesToSend: string;
  attachFiles: string;
  send: string;
  you: string;
  customer: string;
};

export const englishUiText: UiText = {
  close: "Close",
  search: "Search",
  clearSearch: "Clear search",
  selected: "Selected",
  remove: "Remove",
  removeFile: (name) => `Remove ${name}`,
  noMatches: "No matches. Try another spelling.",
  done: "Done",
  phoneNumber: "Phone number",
  countryCode: "Country code",
  countryOrCode: "Country or code",
  searchCountries: "Search countries",
  addDates: "Add dates",
  addDate: "Add date",
  pickRange: "Pick the first day, then the last.",
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  nights: (n) => `${n} night${n === 1 ? "" : "s"}`,
  messages: "Messages",
  writeToConsultant: "Write to your consultant…",
  writeToCustomer: "Write to the customer…",
  writeOrAttach: "Write a message or attach a file.",
  attachUpTo: (n) => `Attach up to ${n} files at a time.`,
  message: "Message",
  filesToSend: "Files to send",
  attachFiles: "Attach files",
  send: "Send",
  you: "You",
  customer: "Customer",
};

const Ctx = createContext<UiText>(englishUiText);

export function UiTextProvider({ text, children }: { text: UiText; children: ReactNode }) {
  return <Ctx.Provider value={text}>{children}</Ctx.Provider>;
}

export const useUiText = () => useContext(Ctx);
