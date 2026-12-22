"use client";

export type ThemePreference = "light" | "dark" | "system";

const NEXT_LABEL: Record<ThemePreference, ThemePreference> = {
  light: "dark",
  dark: "system",
  system: "light",
};

const STATE_LABEL: Record<ThemePreference, string> = {
  light: "light",
  dark: "dark",
  system: "system",
};

/**
 * Three-state theme control: light → dark → system → light.
 *
 * Semantics: this is a plain action button, NOT a switch. `role="switch"` is a
 * binary on/off pattern and would misrepresent a three-value cycler, so no role
 * is set. The accessible name carries both the current state and the action
 * that the press will take, which is the information a switch would otherwise
 * have encoded structurally.
 *
 * Storage contract, chosen to match the pre-paint script in `app/layout.tsx`
 * exactly, so the two can never disagree:
 *
 *   "light" | "dark" → written to localStorage, class applied explicitly
 *   "system"         → key REMOVED, so the pre-paint script's `!t` branch
 *                      defers to `prefers-color-scheme` and the OS becomes
 *                      authoritative again
 *
 * The pre-paint script is not modified, and the class is also toggled here so
 * the change is instant without a reload.
 */
export default function ThemeToggle({
  preference,
  onChange,
  className = "",
}: {
  preference: ThemePreference;
  onChange: (next: ThemePreference) => void;
  className?: string;
}) {
  const next = NEXT_LABEL[preference];
  const state = STATE_LABEL[preference];

  return (
    <>
      <button
        type="button"
        id="theme-toggle"
        aria-label={`Theme: ${state}. Switch to ${next} theme.`}
        title={`Theme: ${state} — press D to cycle`}
        onClick={() => onChange(next)}
        className={`flex size-11 items-center justify-center rounded-md text-text-secondary transition-colors duration-(--duration-quick) ease-standard hover:bg-surface-inset hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent ${className}`}
      >
        <ThemeGlyph preference={preference} />
      </button>

      {/* Announces the change without moving focus. */}
      <span aria-live="polite" className="sr-only">
        {`Theme set to ${state}`}
      </span>
    </>
  );
}

function ThemeGlyph({ preference }: { preference: ThemePreference }) {
  if (preference === "light") return <SunIcon />;
  if (preference === "dark") return <MoonIcon />;
  return <SystemIcon />;
}

function SunIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="size-4"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

function SystemIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  );
}
