"use client";

import { useCallback } from "react";
import { Conversation, type ConversationMessage } from "@vizamore/ui";
import { fetchCustomerThread, sendCustomerMessage, type ThreadScope } from "@/lib/actions/messages";

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.docx";
const HELP = "Share passport copies, photos, bank statements or bookings: PDF, JPG, PNG, WebP or Word, up to 10 MB each. Only you and Vizamore staff can open them.";

/** The customer's side of a conversation, on the account page or a tracking link. */
export function CustomerConversation({
  scope,
  initial,
  emptyText,
  label,
  className,
}: {
  scope: ThreadScope;
  initial: ConversationMessage[];
  emptyText: string;
  label?: string;
  className?: string;
}) {
  const token = scope.kind === "lead" ? scope.token : undefined;
  const send = useCallback((form: FormData) => sendCustomerMessage(scope, form), [scope]);
  const refresh = useCallback(() => fetchCustomerThread(scope), [scope]);
  return (
    <Conversation
      viewer="CUSTOMER"
      initial={initial}
      send={send}
      refresh={refresh}
      fileUrl={(id) => (process.env.NEXT_PUBLIC_DEMO === "1" ? "#" : `/files/${id}${token ? `?t=${encodeURIComponent(token)}` : ""}`)}
      emptyText={emptyText}
      accept={ACCEPT}
      help={HELP}
      label={label}
      className={className}
    />
  );
}
