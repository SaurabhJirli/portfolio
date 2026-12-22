import { getCollection, filterVisible, sortByDateDesc } from "@/lib/content";
import Navigation from "@/components/global/Navigation";
import type { PaletteProject } from "@/components/global/CommandBar";

/**
 * Server component that owns the site header.
 *
 * All portfolio content for the command palette is read here, on the server,
 * and handed to the interactive header as plain props. Nothing is fetched from
 * the client, so static generation is preserved and the palette costs no
 * additional requests at runtime.
 *
 * Only projects are loaded. This portfolio has no blog section, so no post
 * collection is read and none is serialised into the client payload.
 */
export default async function SiteHeader() {
  const projectEntries = await getCollection("projects");

  const projects: PaletteProject[] = filterVisible(
    sortByDateDesc(projectEntries)
  ).map((entry) => ({
    title: String(entry.data.title ?? ""),
    description: String(entry.data.subtitle ?? ""),
    slug: entry.slug,
    year: entry.data.pubDate
      ? String(new Date(String(entry.data.pubDate)).getFullYear())
      : "",
    status: entry.data.status ? String(entry.data.status) : null,
  }));

  return <Navigation projects={projects} />;
}
