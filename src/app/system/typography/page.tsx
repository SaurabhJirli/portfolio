import Text from "@/components/fundations/elements/Text";
import Wrapper from "@/components/fundations/containers/Wrapper";

/**
 * The three faces the site uses, all self-hosted by `next/font` in
 * `app/layout.tsx`. There is no fourth face, and no request to an external font
 * CDN.
 *
 * The specimen strings below are set in the real faces, so this page doubles as
 * a check that the wiring works.
 */
const FACES = [
  {
    token: "--font-display",
    name: "Instrument Serif",
    role: "Display only — section headings, emphasis words, italic accents",
    weights: "400, roman + italic",
    utility: "font-display",
    sampleClass: "font-display italic",
    sample: "Systems that stay up",
  },
  {
    token: "--font-sans",
    name: "Geist",
    role: "Body and UI — all prose and headings outside the display scale",
    weights: "100–900 variable",
    utility: "font-sans",
    sampleClass: "font-sans",
    sample: "Readable at every size the interface uses",
  },
  {
    token: "--font-mono",
    name: "Geist Mono",
    role: "Metadata — dates, indices, labels, stacks, shortcuts, technical facts",
    weights: "100–900 variable",
    utility: "font-mono",
    sampleClass: "font-mono",
    sample: "2025-04-01 · 14:32:07 IST · 01",
  },
];

const TEXT_SCALE = [
  { variant: "textXS", sample: "Text XS", note: "mono metadata" },
  { variant: "textSM", sample: "Text SM", note: "secondary" },
  { variant: "textBase", sample: "Text Base", note: "body" },
  { variant: "textLG", sample: "Text LG", note: "lead paragraph" },
  { variant: "textXL", sample: "Text XL", note: "large body" },
];

const DISPLAY_SCALE = [
  "displayXS",
  "displaySM",
  "displayMD",
  "displayLG",
  "displayXL",
  "display2XL",
  "display3XL",
  "display4XL",
  "display5XL",
  "display6XL",
];

export default function TypographyPage() {
  return (
    <Wrapper variant="standard" className="py-24">
      <Text tag="h1" variant="displayXL" className="font-display text-balance text-text-primary">
        Typography
      </Text>
      <Text tag="p" variant="textBase" className="mt-4 max-w-[62ch] text-text-secondary leading-relaxed">
        Three faces, all self-hosted. The display serif carries the editorial
        voice, the grotesque handles prose, and the monospace is reserved for
        machine-readable metadata — never mixed into body copy.
      </Text>

      {/* ---------- faces ---------- */}
      <div className="mt-16 flex flex-col gap-10">
        {FACES.map((face) => (
          <section
            key={face.token}
            className="border-t border-border-subtle pt-8"
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
              <span className="w-44 shrink-0 font-mono text-xs text-text-accent">
                {face.token}
              </span>
              <span className="font-mono text-xs text-text-muted">
                {face.name} · {face.weights} ·{" "}
                <span className="text-text-secondary">{face.utility}</span>
              </span>
            </div>
            <p
              className={`mt-4 text-3xl leading-tight tracking-tight text-text-primary sm:text-4xl ${face.sampleClass}`}
            >
              {face.sample}
            </p>
            <p className="mt-3 max-w-[62ch] text-sm text-text-secondary leading-relaxed">
              {face.role}
            </p>
          </section>
        ))}
      </div>

      {/* ---------- text scale ---------- */}
      <Text
        tag="h2"
        variant="textXS"
        className="mt-20 font-mono uppercase tracking-[0.15em] text-text-muted"
      >
        Text scale
      </Text>
      <div className="mt-4 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
        {TEXT_SCALE.map((row) => (
          <div
            key={row.variant}
            className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:gap-8"
          >
            <span className="w-40 shrink-0 font-mono text-xs text-text-muted">
              {row.variant}
            </span>
            <span className="grow text-text-primary">
              <Text tag="p" variant={row.variant as "textXS"}>
                {row.sample}
              </Text>
            </span>
            <span className="font-mono text-xs text-text-muted">{row.note}</span>
          </div>
        ))}
      </div>

      {/* ---------- display scale ---------- */}
      <Text
        tag="h2"
        variant="textXS"
        className="mt-20 font-mono uppercase tracking-[0.15em] text-text-muted"
      >
        Display scale — Instrument Serif
      </Text>
      <Text tag="p" variant="textSM" className="mt-3 max-w-[62ch] text-text-secondary leading-relaxed">
        Each step is responsive on its own; the values below are the sm-to-lg
        range from the primitive and continue past the viewport on the largest
        steps.
      </Text>
      <div className="mt-6 flex flex-col gap-6">
        {DISPLAY_SCALE.map((variant) => (
          <div key={variant} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-8">
            <span className="w-40 shrink-0 font-mono text-xs text-text-muted">
              {variant}
            </span>
            <span className="font-display italic tracking-tight text-text-primary">
              <Text tag="p" variant={variant as "displayXS"}>
                {variant}
              </Text>
            </span>
          </div>
        ))}
      </div>

      {/* ---------- measures ---------- */}
      <Text
        tag="h2"
        variant="textXS"
        className="mt-20 font-mono uppercase tracking-[0.15em] text-text-muted"
      >
        Measure
      </Text>
      <Text tag="p" variant="textBase" className="mt-4 max-w-[62ch] text-text-secondary leading-relaxed">
        Body copy is capped at 62ch, lead paragraphs at 54ch. Both are available
        as custom properties: var(--text-measure) and var(--text-measure-lead).
      </Text>
    </Wrapper>
  );
}
