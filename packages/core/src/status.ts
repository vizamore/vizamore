// Lead pipeline. Staff see the internal labels; customers see the board labels,
// which read like a departures board row (one short word or two).

export const LEAD_STATUSES = ["NEW", "CONTACTED", "QUOTED", "IN_PROGRESS", "COMPLETED", "CLOSED"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUOTED: "Quote sent",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CLOSED: "Closed",
};

/** What the customer sees on /account. */
export const BOARD_LABEL: Record<LeadStatus, string> = {
  NEW: "Received",
  CONTACTED: "With a consultant",
  QUOTED: "Quote or documents",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CLOSED: "Closed",
};

export const BOARD_HINT: Record<LeadStatus, string> = {
  NEW: "We have your enquiry. A consultant will call you shortly.",
  CONTACTED: "A consultant is working on your request.",
  QUOTED: "We've sent a quote or a document list. Check your email.",
  IN_PROGRESS: "We're processing your booking or application.",
  COMPLETED: "All done. Have a good trip.",
  CLOSED: "This enquiry is closed. Send a new one any time.",
};

/** Steps shown on the customer's progress line (CLOSED sits outside the line). */
export const BOARD_STEPS: LeadStatus[] = ["NEW", "CONTACTED", "QUOTED", "IN_PROGRESS", "COMPLETED"];

export function boardStepIndex(status: LeadStatus): number {
  const i = BOARD_STEPS.indexOf(status);
  return i === -1 ? -1 : i;
}

export const OPEN_STATUSES: LeadStatus[] = ["NEW", "CONTACTED", "QUOTED", "IN_PROGRESS"];
