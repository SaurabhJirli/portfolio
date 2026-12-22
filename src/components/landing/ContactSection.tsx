import Wrapper from "@/components/fundations/containers/Wrapper";
import RevealWrapper from "@/components/global/RevealWrapper";
import CopyEmail from "@/components/global/CopyEmail";
import {
  GithubIcon,
  LinkedinIcon,
} from "@/components/global/icons/InlineIcons";
import { SITE_GITHUB_URL, SITE_LINKEDIN_URL } from "@/lib/site";

/**
 * Homepage "Connect with me" section — the canonical way to reach Saurabh.
 *
 * ---------------------------------------------------------------------------
 * What was borrowed from the reference
 * ---------------------------------------------------------------------------
 * The reference's `connect` section is the same small keycap idea as its tech
 * stack, reduced to a short list of real destinations: a muted heading, then a
 * handful of compact items each carrying a small icon. The concept worth taking
 * is that restraint — the section is an index of how to get in touch, nothing
 * more, and it carries no persuasion.
 *
 * Borrowed: the muted single heading, a small icon per destination, compact
 * restrained rows, and the "only real destinations" rule.
 *
 * Not borrowed: linking every item to a third party for no benefit, the
 * reference's own destinations (Twitter/X and a Google Drive resume are not
 * configured on this site, and inventing them would be fabrication), and any
 * conversion framing.
 *
 * Rows use a `divide-y` structure rather than a wrapping keycap row: with
 * exactly three destinations, aligned rows are more scannable than wrapped
 * chips of different widths, and the measure is controllable.
 *
 * ---------------------------------------------------------------------------
 * Content
 * ---------------------------------------------------------------------------
 * Email, GitHub, LinkedIn — the three that exist in `lib/site.ts`, which is the
 * same source the metadata, RSS feed and command palette read. No Twitter/X
 * (`SITE_X_HANDLE` is a handle with no configured URL), no resume (no resume
 * exists in this repository), no contact form, no availability or
 * response-time claim.
 *
 * The email reuses `CopyEmail`, so the clipboard behaviour is not duplicated: it
 * is a real `mailto:` link with a copy button beside it, and copying is an
 * accelerator rather than the only route.
 */
const LINKS = [
  {
    label: "GitHub",
    href: SITE_GITHUB_URL,
    handle: "github.com/SaurabhJirli",
    Icon: GithubIcon,
  },
  {
    label: "LinkedIn",
    href: SITE_LINKEDIN_URL,
    handle: "linkedin.com/in/saurabhrjirli",
    Icon: LinkedinIcon,
  },
];

export default function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-24 bg-surface-inset">
      <Wrapper variant="standard" className="pt-8 pb-16 md:pb-20">
        <RevealWrapper stagger={0.08}>
          <h2 className="font-mono text-xs font-normal uppercase tracking-[0.2em] text-text-muted">
            Connect with me
          </h2>

          <div
            data-reveal
            className="mt-8 flex flex-col divide-y divide-border-subtle"
          >
            <div className="grid grid-cols-1 items-start gap-x-8 gap-y-2 py-4 md:grid-cols-[8rem_minmax(0,1fr)] md:gap-y-0">
              <h3 className="font-mono text-[11px] font-normal uppercase tracking-[0.15em] text-text-muted md:pt-2.5">
                Email
              </h3>
              <div className="min-w-0">
                <CopyEmail />
              </div>
            </div>

            {LINKS.map(({ label, href, handle, Icon }) => (
              <div
                key={label}
                className="grid grid-cols-1 items-start gap-x-8 gap-y-1 py-4 md:grid-cols-[8rem_minmax(0,1fr)] md:gap-y-0"
              >
                <h3 className="font-mono text-[11px] font-normal uppercase tracking-[0.15em] text-text-muted md:pt-2.5">
                  {label}
                </h3>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 w-fit max-w-full items-center gap-2 text-sm text-text-secondary transition-colors duration-(--duration-quick) ease-standard hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent"
                >
                  <Icon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-text-muted transition-colors duration-(--duration-quick) ease-standard group-hover:text-text-primary"
                  />
                  <span className="break-all border-b border-transparent pb-px transition-colors duration-(--duration-quick) ease-standard group-hover:border-current">
                    {handle}
                  </span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-text-accent transition-transform duration-(--duration-base) ease-standard group-hover:translate-x-0.5 motion-reduce:transition-none"
                  >
                    &#8599;
                  </span>
                  <span className="sr-only">
                    {label} profile (opens in a new tab)
                  </span>
                </a>
              </div>
            ))}
          </div>
        </RevealWrapper>
      </Wrapper>
    </section>
  );
}
