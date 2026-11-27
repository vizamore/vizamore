"use client";

import { forwardRef } from "react";
import { Button as RACButton, type ButtonProps as RACButtonProps } from "react-aria-components";
import { buttonClass, type ButtonSize, type ButtonVariant } from "./button-styles";
import { cn } from "./cn";
import { Spinner } from "./spinner";

export { buttonClass, type ButtonSize, type ButtonVariant };

export type ButtonProps = Omit<RACButtonProps, "className"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", className, isPending, children, ...props },
  ref,
) {
  return (
    <RACButton ref={ref} isPending={isPending} className={buttonClass(variant, size, className)} {...props}>
      {(rp) => (
        <>
          <span className={cn("inline-flex items-center gap-2", isPending && "opacity-0")}>
            {typeof children === "function" ? children(rp) : children}
          </span>
          {isPending ? (
            <span className="absolute inset-0 grid place-items-center" aria-hidden>
              <Spinner className="size-5" />
            </span>
          ) : null}
        </>
      )}
    </RACButton>
  );
});
