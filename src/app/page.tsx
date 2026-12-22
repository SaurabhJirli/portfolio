import Hero from "@/components/landing/Hero";
import ProjectsSection from "@/components/landing/ProjectsSection";
import WorkSection from "@/components/landing/WorkSection";
import StackSection from "@/components/landing/StackSection";
import ContactSection from "@/components/landing/ContactSection";

/**
 * Homepage order — the approved sequence, and the one `SITE_NAV` mirrors.
 *
 *   Hero -> Projects -> Work -> Tech Stack -> Connect with me
 *
 * Each section owns one job and the content does not cross over:
 *
 *   Hero     who I am, and the scope of the work
 *   Projects things I've built
 *   Work     what I've done professionally
 *   Stack    tools I've worked with
 *   Contact  how to reach me
 *   Footer   utility and closing information
 *
 * There is no About section: the Hero is the introduction, and the standalone
 * About section that used to sit here repeated the Hero's and Work's claims a
 * third time. Do not reintroduce one.
 *
 * There is no Blog or Writing section and there never will be; the blog routes
 * still exist but are unreferenced and are scheduled for the cleanup phase.
 *
 * The previous `<ContactCta />` was a marketing card that linked to
 * `/forms/contact`. That link is gone: `#contact` is the canonical destination
 * now, and `/forms/contact` survives only as an unpromoted direct URL until
 * cleanup.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <ProjectsSection />
      <WorkSection />
      <StackSection />
      <ContactSection />
    </>
  );
}
