/**
 * Keyboard-only escape hatch to the main content.
 *
 * Visually hidden until it receives focus, at which point it becomes clearly
 * visible. Targets `#main`, which the root layout provides.
 */
export default function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only rounded-md focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:flex focus:h-11 focus:items-center focus:border focus:border-border-subtle focus:bg-surface focus:px-4 focus:text-sm focus:font-medium focus:text-text-primary focus:shadow-card focus:outline-none focus:ring-2 focus:ring-text-accent"
    >
      Skip to content
    </a>
  );
}
