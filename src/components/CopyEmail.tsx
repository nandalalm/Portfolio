"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail } from "./icons";

/**
 * Copies the email to the clipboard; falls back to opening the mail app.
 * `iconOnly`: just a mail icon (a tick once copied, with a small "Copied" tag)
 */
export default function CopyEmail({
  email,
  className,
  children,
  iconOnly = false,
}: {
  email: string;
  className?: string;
  children?: React.ReactNode;
  iconOnly?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  if (iconOnly)
    return (
      <button type="button" onClick={copy} className={`relative ${className ?? ""}`} aria-label="Copy email" title="Copy email">
        {copied ? <Check className="size-4 text-accent" /> : <Mail className="size-4" />}
        {copied && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-surface px-1.5 py-0.5 text-[0.6875rem] text-muted"
          >
            Copied
          </span>
        )}
        <span role="status" className="sr-only">
          {copied ? "Email copied" : ""}
        </span>
      </button>
    );

  return (
    <button type="button" onClick={copy} className={className}>
      {children ?? email}
      {copied ? <Check className="size-4 text-accent" /> : <Copy className="size-4" />}
      <span role="status" className="sr-only">
        {copied ? "Email copied" : ""}
      </span>
    </button>
  );
}
