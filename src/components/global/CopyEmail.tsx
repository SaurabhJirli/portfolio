"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_EMAIL } from "@/lib/site";
import { CheckIcon, CopyIcon, MailIcon } from "@/components/global/icons/InlineIcons";

/**
 * Email contact with a copy-to-clipboard affordance.
 *
 * The visible label is a real `mailto:` link, so copying is an accelerator
 * rather than the only way to make contact — the fallback the brief requires.
 */
export default function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(SITE_EMAIL);
    } catch {
      // Clipboard can be blocked (insecure context, denied permission). The
      // mailto link beside this button still works, so failing quietly is
      // better than surfacing an error the user cannot act on.
      return;
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="flex items-center gap-1">
      <a
        href={`mailto:${SITE_EMAIL}`}
        className="group flex min-h-[2.75rem] items-center gap-2 text-sm text-text-secondary transition-colors duration-(--duration-quick) ease-standard hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent"
      >
        <MailIcon className="size-4 shrink-0 text-text-muted transition-colors duration-(--duration-quick) ease-standard group-hover:text-text-primary" />
        <span className="break-all">{SITE_EMAIL}</span>
      </a>

      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Email address copied" : "Copy email address"}
        className="flex size-11 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors duration-(--duration-quick) ease-standard hover:bg-surface-inset hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent"
      >
        {copied ? (
          <CheckIcon className="size-4 text-text-accent" />
        ) : (
          <CopyIcon className="size-4" />
        )}
      </button>

      <span aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>

      {/* Visible, temporary confirmation. */}
      <span
        aria-hidden="true"
        className={`font-mono text-xs text-text-muted transition-opacity duration-(--duration-base) ease-standard ${
          copied ? "opacity-100" : "opacity-0"
        }`}
      >
        Copied
      </span>
    </div>
  );
}
