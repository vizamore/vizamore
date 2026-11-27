"use client";

import { useCallback } from "react";
import { Conversation, type ConversationMessage } from "@vizamore/ui";
import { fetchStaffThread, sendStaffMessage, type StaffScope } from "@/lib/actions/conversations";

/** Staff side of an enquiry or customer-profile conversation. */
export function StaffConversation({ scope, initial, canSend }: { scope: StaffScope; initial: ConversationMessage[]; canSend: boolean }) {
  const send = useCallback(
    async (form: FormData) => (canSend ? sendStaffMessage(scope, form) : { ok: false as const, message: "Your role can read this conversation but not reply." }),
    [scope, canSend],
  );
  const refresh = useCallback(() => fetchStaffThread(scope), [scope]);
  return (
    <Conversation
      viewer="STAFF"
      initial={initial}
      send={send}
      refresh={refresh}
      fileUrl={(id) => `/files/${id}`}
      emptyText={scope.kind === "lead" ? "No messages on this enquiry yet. Write to the customer, or send them the tracking link so they can reply." : "No messages on this customer's profile yet."}
      accept=".pdf,.jpg,.jpeg,.png,.webp,.docx,.zip"
      help="The customer gets an email (and a notification if they turned them on). Files: PDF, JPG, PNG, WebP, Word or zip, up to 10 MB each."
      label={scope.kind === "lead" ? "Enquiry messages" : "Profile messages"}
    />
  );
}
