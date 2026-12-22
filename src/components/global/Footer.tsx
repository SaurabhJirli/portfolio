import { SITE_NAME, SITE_GITHUB_URL } from "@/lib/site";
import LocalTime from "@/components/global/LocalTime";

/**
 * Site footer — utility and closing information only.
 *
 * ---------------------------------------------------------------------------
 * Responsibility split
 * ---------------------------------------------------------------------------
 * Each part of the page now owns exactly one job, and this is the quietest one:
 *
 *   Hero          who I am, and the scope of the work
 *   Header        navigation
 *   Projects      things I've built
 *   Work          what I've done professionally
 *   Tech Stack    tools I've worked with
 *   Connect       email, GitHub, LinkedIn — how to reach me
 *   Footer        time, copyright, authorship, source
 *
 * The previous footer carried a wordmark, a two-sentence biography, a Pune and
 * hobbies line, the email, and a full duplicate of `SITE_NAV`. All of that
 * already existed elsewhere on the page, so the footer was the third place the
 * same claims appeared. It is now a closing utility row and nothing else.
 *
 * ---------------------------------------------------------------------------
 * What was borrowed from the reference's footer
 * ---------------------------------------------------------------------------
 * A centred, hairline-topped closing block that pairs a live clock with a short
 * "Built by …" line and a source link. The reference also shows a visitor
 * counter and a contribution graph elsewhere; both are vanity metrics and are
 * deliberately not copied.
 *
 * ---------------------------------------------------------------------------
 * The source link
 * ---------------------------------------------------------------------------
 * This points at `SITE_GITHUB_URL`, the existing public GitHub destination for
 * this site. NOTE: no dedicated portfolio *repository* URL exists anywhere in
 * this repository yet, so this is the account link. If the portfolio is
 * published to its own repository, point this at that URL instead — it is the
 * only line in the file that needs to change.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-border-subtle">
      <div className="mx-auto w-full max-w-5xl px-5 py-12 text-center sm:px-8 sm:py-14">
        <div className="flex justify-center">
          <LocalTime />
        </div>

        <p className="mt-5 text-xs text-text-muted">
          &copy; {year} {SITE_NAME}
        </p>

        <p className="mt-1 text-xs text-text-muted">
          Built by{" "}
          <a
            href={SITE_GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-secondary underline-offset-4 transition-colors duration-(--duration-quick) ease-standard hover:text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent"
          >
            {SITE_NAME}
          </a>
          .{" "}
          <a
            href={SITE_GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-secondary underline-offset-4 transition-colors duration-(--duration-quick) ease-standard hover:text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent"
          >
            Source
          </a>{" "}
          on GitHub.
        </p>
      </div>
    </footer>
  );
}
