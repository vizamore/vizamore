"use client";

import { useCallback } from "react";
import { Conversation, type ConversationMessage } from "@vizamore/ui";
import { fetchCustomerThread, sendCustomerMessage, type ThreadScope } from "@/lib/actions/messages";
import { useLang, useTr } from "@/i18n/client";
import { msg } from "@/i18n/data";

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.docx";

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
  const t = useTr();
  const lang = useLang();
  const token = scope.kind === "lead" ? scope.token : undefined;
  const send = useCallback(
    async (form: FormData) => {
      const res = await sendCustomerMessage(scope, form);
      return res.ok ? res : { ...res, message: msg(res.message, lang) };
    },
    [scope, lang],
  );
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
      help={t(
        "Share passport copies, photos, bank statements or bookings: PDF, JPG, PNG, WebP or Word, up to 10 MB each. Only you and Vizamore staff can open them.",
        "شارك نسخ الجواز أو الصور أو كشوف الحساب أو الحجوزات: PDF أو JPG أو PNG أو WebP أو Word، حتى 10 ميغابايت لكل ملف. لا يفتحها إلا أنت وفريق فيزامور.",
      )}
      label={label}
      className={className}
    />
  );
}
