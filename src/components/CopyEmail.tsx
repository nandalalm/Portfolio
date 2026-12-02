"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "./icons";

/** Copies the email to the clipboard; falls back to opening the mail app */
export default function CopyEmail({
  email,
  className,
  children,
}: {
  email: string;
  className?: string;
  children?: React.ReactNode;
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
