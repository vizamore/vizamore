"use client";

import type { ReactNode } from "react";
import { Dialog, Heading, Modal, ModalOverlay, Popover, type PopoverProps } from "react-aria-components";
import { X } from "../icons";
import { cn } from "../cn";
import { useIsPhone } from "../use-media";
import { useUiText } from "../ui-text";

/**
 * The surface a field's picker opens in: an anchored glass popover on larger
 * screens, a bottom sheet on phones (easier to reach and to scroll). Must be
 * rendered inside a RAC <DialogTrigger> next to the trigger button.
 */
export function PickerSurface({
  title,
  children,
  placement = "bottom start",
  width = "min(420px, 92vw)",
  className,
}: {
  title: string;
  children: (close: () => void) => ReactNode;
  placement?: PopoverProps["placement"];
  width?: string;
  className?: string;
}) {
  const phone = useIsPhone();
  const closeLabel = useUiText().close;

  if (phone) {
    return (
      <ModalOverlay isDismissable className="vz-modal-overlay fixed inset-0 z-[80] flex items-end bg-[var(--scrim)] backdrop-blur-[2px]">
        <Modal className="vz-modal w-full outline-hidden">
          <Dialog aria-label={title} className="flex max-h-[86dvh] flex-col rounded-t-xl bg-snow pb-[env(safe-area-inset-bottom)] shadow-xl outline-hidden">
            {({ close }) => (
              <>
                <div className="flex items-center justify-between px-5 pb-2 pt-4">
                  <Heading slot="title" className="text-lg font-extrabold">
                    {title}
                  </Heading>
                  <button
                    type="button"
                    onClick={close}
                    className="grid size-11 place-items-center rounded-full text-ink-700 hover:bg-ink-100"
                    aria-label={closeLabel}
                  >
                    <X className="size-5" aria-hidden />
                  </button>
                </div>
                <div data-lenis-prevent className={cn("min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-3 pb-4", className)}>{children(close)}</div>
              </>
            )}
          </Dialog>
        </Modal>
      </ModalOverlay>
    );
  }

  return (
    <Popover
      placement={placement}
      offset={10}
      className="vz-popover glass glass-strong z-[80] max-w-[calc(100vw-16px)] overflow-hidden rounded-lg outline-hidden"
      style={{ width }}
    >
      <Dialog aria-label={title} data-lenis-prevent className={cn("vz-scroll max-h-[min(70vh,560px)] overflow-y-auto overflow-x-hidden overscroll-contain p-2 outline-hidden", className)}>
        {({ close }) => <>{children(close)}</>}
      </Dialog>
    </Popover>
  );
}
