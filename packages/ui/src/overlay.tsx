"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Dialog, Heading, Modal, ModalOverlay } from "react-aria-components";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Info, TriangleAlert, X } from "./icons";
import { cn } from "./cn";
import { useUiText } from "./ui-text";
import { springPop } from "./motion/springs";

// ---------------------------------------------------------------- modal dialog

export function GlassDialog({
  isOpen,
  onOpenChange,
  title,
  hideTitle = false,
  children,
  size = "md",
  isDismissable = true,
  className,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  hideTitle?: boolean;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  isDismissable?: boolean;
  className?: string;
}) {
  const closeLabel = useUiText().close;
  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={isDismissable}
      className="vz-modal-overlay fixed inset-0 z-[60] flex items-end justify-center bg-[var(--scrim)] p-0 backdrop-blur-[3px] sm:items-center sm:p-6"
    >
      <Modal
        className={cn(
          "vz-modal w-full outline-hidden",
          size === "sm" && "sm:max-w-md",
          size === "md" && "sm:max-w-lg",
          size === "lg" && "sm:max-w-2xl",
          size === "xl" && "sm:max-w-[880px]",
        )}
      >
        <Dialog
          aria-label={hideTitle ? title : undefined}
          className={cn(
            // The rounded surface never scrolls itself; an inner area does, so the scrollbar stays inside the corners.
            "glass glass-strong relative flex max-h-[92dvh] flex-col overflow-hidden rounded-t-xl outline-hidden [--glass-fill:color-mix(in_srgb,var(--color-snow)_95%,transparent)] sm:rounded-xl",
            className,
          )}
        >
          {({ close }) => (
            <>
              {isDismissable ? (
                <button
                  type="button"
                  onClick={close}
                  aria-label={closeLabel}
                  className="absolute end-3 top-3 z-10 grid size-11 place-items-center rounded-full text-ink-700 hover:bg-white/70 focus-visible:shadow-[var(--focus-ring)]"
                >
                  <X aria-hidden className="size-5" />
                </button>
              ) : null}
              <div className="vz-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
                {hideTitle ? null : (
                  <Heading slot="title" className="pe-10 text-2xl font-extrabold">
                    {title}
                  </Heading>
                )}
                {children}
              </div>
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

// ---------------------------------------------------------------- toasts

type Toast = { id: number; tone: "success" | "info" | "error"; message: string };
const ToastCtx = createContext<(t: Omit<Toast, "id">) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = ++idRef.current;
    setToasts((all) => [...all.slice(-2), { ...t, id }]);
    window.setTimeout(() => setToasts((all) => all.filter((x) => x.id !== id)), t.tone === "error" ? 7000 : 4500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--tabbar-h,0px)+16px)] z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:px-6">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
              transition={springPop}
              role={t.tone === "error" ? "alert" : "status"}
              className="glass glass-strong pointer-events-auto flex max-w-md items-start gap-3 rounded-lg px-4 py-3 text-base font-semibold"
            >
              {t.tone === "success" ? <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-success" /> : null}
              {t.tone === "info" ? <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-sky-700" /> : null}
              {t.tone === "error" ? <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-error" /> : null}
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

// ---------------------------------------------------------------- OTP input

/** Six separate boxes that behave as one field: paste, autofill and arrows all work. */
export function OtpInput({
  value,
  onChange,
  length = 6,
  invalid,
  autoFocus,
  label = "6-digit code",
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  invalid?: boolean;
  autoFocus?: boolean;
  label?: string;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);
  const digits = value.padEnd(length, " ").slice(0, length).split("");
  const active = Math.min(value.length, length - 1);

  return (
    <div className="relative">
      <input
        ref={inputRef}
        aria-label={label}
        aria-invalid={invalid || undefined}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d*"
        maxLength={length}
        value={value}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
        className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
      />
      <div aria-hidden className="flex justify-between gap-2">
        {digits.map((d, i) => (
          <span
            key={i}
            className={cn(
              "grid h-14 flex-1 place-items-center rounded-md border bg-white font-data text-2xl font-semibold transition-[border-color,box-shadow] sm:h-16 sm:text-[1.75rem]",
              invalid ? "border-error" : "border-ink-300",
              focused && i === active && !invalid && "border-sky-500 shadow-[0_0_0_2px_var(--color-sky-500)]",
            )}
          >
            {d.trim()}
          </span>
        ))}
      </div>
    </div>
  );
}
