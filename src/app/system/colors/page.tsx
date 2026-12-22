import Text from "@/components/fundations/elements/Text";
import Wrapper from "@/components/fundations/containers/Wrapper";

/**
 * Semantic layer.
 *
 * Components should only ever reach for these. The `base-*` and `accent-*`
 * ramps further down are internal: they exist to generate the values above and
 * to populate the raw-palette utilities still used by legacy components, which
 * are migrated away gradually during the redesign phases.
 */
const SURFACES = [
  { token: "canvas", className: "bg-canvas", note: "page background" },
  { token: "surface", className: "bg-surface", note: "default raised block" },
  {
    token: "surface-elevated",
    className: "bg-surface-elevated",
    note: "highest raised block",
  },
  {
    token: "surface-inset",
    className: "bg-surface-inset",
    note: "recessed / banded area",
  },
];

const BORDERS = [
  { token: "border-subtle", className: "border-border-subtle", note: "hairlines, dividers" },
  { token: "border-strong", className: "border-border-strong", note: "hover / emphasis edges" },
];

const TEXT_TOKENS = [
  {
    token: "text-primary",
    className: "text-text-primary",
    sample: "Primary — headings and emphasis",
  },
  {
    token: "text-secondary",
    className: "text-text-secondary",
    sample: "Secondary — body copy and descriptions",
  },
  {
    token: "text-muted",
    className: "text-text-muted",
    sample: "Muted — metadata, dates, labels",
  },
  {
    token: "text-accent",
    className: "text-text-accent",
    sample: "Accent — index numbers, active state, links",
  },
];

/**
 * Worst-case WCAG 2.1 contrast ratios, verified against the four surface
 * tokens in each theme on 2026-09-27.
 *
 * These are baked in rather than measured in the browser on purpose. Reading
 * computed colours requires a client component, which would ship the whole
 * stylesheet's variable graph to the browser and hand a system-critical page to
 * hydration — a bad trade for a decorative readout. The tradeoff is that these
 * numbers must be recomputed by hand if a token value changes.
 *
 * `text` marks the 4.5:1 AA body-text threshold. Border tokens are decorative
 * hairlines and are not held to 3:1; that threshold applies to boundaries that
 * are the only means of identifying a control, and these are not.
 */
const CONTRAST = [
  { token: "text-primary", light: 15.26, dark: 13.85, kind: "text" },
  { token: "text-secondary", light: 5.65, dark: 4.36, kind: "text" },
  { token: "text-muted", light: 4.56, dark: 5.11, kind: "text" },
  { token: "text-accent", light: 6.45, dark: 9.51, kind: "text" },
  { token: "border-subtle", light: 1.34, dark: 1.33, kind: "deco" },
  { token: "border-strong", light: 1.5, dark: 1.47, kind: "deco" },
];

const ACCENT = [
  "50", "100", "200", "300", "400",
  "500", "600", "700", "800", "900", "950",
];

const BASE = ACCENT;

function Ratio({ value, kind }: { value: number; kind: string }) {
  const pass = kind === "text" ? value >= 4.5 : value >= 3;
  return (
    <span
      className={
        pass
          ? "text-text-muted font-mono text-xs tabular-nums"
          : "text-text-accent font-mono text-xs tabular-nums"
      }
    >
      {value.toFixed(2)}:1
    </span>
  );
}

export default function ColorsPage() {
  return (
    <Wrapper variant="standard" className="py-24">
      <Text
        tag="h1"
        variant="displayXL"
        className="font-display text-balance text-text-primary"
      >
        Colors
      </Text>

      <Text tag="p" variant="textBase" className="mt-4 max-w-[62ch] text-text-secondary leading-relaxed">
        Two layers. The semantic layer is the public API — every component reads
        from it. The raw ramps underneath are internal and exist only to
        generate those values.
      </Text>

      {/* ---------- semantic surfaces ---------- */}
      <Text
        tag="h2"
        variant="textXS"
        className="mt-16 font-mono uppercase tracking-[0.15em] text-text-muted"
      >
        Surfaces
      </Text>
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {SURFACES.map((item) => (
          <div
            key={item.token}
            className={`${item.className} rounded-xl border border-border-subtle p-4`}
          >
            <p className="font-mono text-xs text-text-primary">{item.token}</p>
            <p className="mt-1 text-xs text-text-muted">{item.note}</p>
          </div>
        ))}
      </div>

      {/* ---------- semantic text ---------- */}
      <Text
        tag="h2"
        variant="textXS"
        className="mt-16 font-mono uppercase tracking-[0.15em] text-text-muted"
      >
        Text
      </Text>
      <div className="mt-4 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
        {TEXT_TOKENS.map((item) => (
          <div
            key={item.token}
            className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:gap-8"
          >
            <span className="w-40 shrink-0 font-mono text-xs text-text-muted">
              {item.token}
            </span>
            <span className={`text-lg ${item.className}`}>{item.sample}</span>
          </div>
        ))}
      </div>
      <Text tag="p" variant="textXS" className="mt-3 font-mono text-text-muted">
        text-accent is a dedicated text step. The raw accent-600/700 steps fail
        AA on light surfaces, so they must not be used for type.
      </Text>

      {/* ---------- semantic borders ---------- */}
      <Text
        tag="h2"
        variant="textXS"
        className="mt-16 font-mono uppercase tracking-[0.15em] text-text-muted"
      >
        Borders
      </Text>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {BORDERS.map((item) => (
          <div
            key={item.token}
            className={`${item.className} rounded-xl bg-surface p-4`}
          >
            <p className="font-mono text-xs text-text-primary">{item.token}</p>
            <p className="mt-1 text-xs text-text-muted">{item.note}</p>
          </div>
        ))}
      </div>

      {/* ---------- verified contrast ---------- */}
      <Text
        tag="h2"
        variant="textXS"
        className="mt-16 font-mono uppercase tracking-[0.15em] text-text-muted"
      >
        Verified contrast
      </Text>
      <Text tag="p" variant="textSM" className="mt-3 max-w-[62ch] text-text-secondary leading-relaxed">
        Worst-case ratio across all four surfaces, per theme. Computed from the
        token values above and checked in September 2026. Static by design — see
        the note in the source file.
      </Text>
      <table className="mt-4 w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border-subtle">
            <th className="py-2 font-mono text-xs font-normal uppercase tracking-[0.15em] text-text-muted">
              Token
            </th>
            <th className="py-2 font-mono text-xs font-normal uppercase tracking-[0.15em] text-text-muted">
              Light
            </th>
            <th className="py-2 font-mono text-xs font-normal uppercase tracking-[0.15em] text-text-muted">
              Dark
            </th>
            <th className="py-2 font-mono text-xs font-normal uppercase tracking-[0.15em] text-text-muted">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {CONTRAST.map((row) => (
            <tr key={row.token} className="border-b border-border-subtle">
              <td className="py-2.5 font-mono text-xs text-text-primary">
                {row.token}
              </td>
              <td className="py-2.5">
                <Ratio value={row.light} kind={row.kind} />
              </td>
              <td className="py-2.5">
                <Ratio value={row.dark} kind={row.kind} />
              </td>
              <td className="py-2.5 font-mono text-xs text-text-muted">
                {row.kind === "text"
                  ? row.light >= 4.5 && row.dark >= 4.5
                    ? "AA"
                    : "AA large only"
                  : "decorative"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Text tag="p" variant="textXS" className="mt-3 font-mono text-text-muted">
        text-secondary on surface-elevated in dark mode is 4.36:1 — below the
        4.5:1 body threshold. Not currently used on that surface; revisit if
        that changes.
      </Text>

      {/* ---------- internal ramps ---------- */}
      <Text
        tag="h2"
        variant="textXS"
        className="mt-16 font-mono uppercase tracking-[0.15em] text-text-muted"
      >
        Accent — internal ramp
      </Text>
      <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-11">
        {ACCENT.map((step) => (
          <div key={step} className="flex flex-col items-center gap-2">
            <div className={`aspect-square w-full rounded-full bg-accent-${step}`} />
            <span className="font-mono text-[10px] text-text-muted">{step}</span>
          </div>
        ))}
      </div>

      <Text
        tag="h2"
        variant="textXS"
        className="mt-12 font-mono uppercase tracking-[0.15em] text-text-muted"
      >
        Base — internal ramp
      </Text>
      <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-11">
        {BASE.map((step) => (
          <div key={step} className="flex flex-col items-center gap-2">
            <div className={`aspect-square w-full rounded-full bg-base-${step}`} />
            <span className="font-mono text-[10px] text-text-muted">{step}</span>
          </div>
        ))}
      </div>
    </Wrapper>
  );
}
