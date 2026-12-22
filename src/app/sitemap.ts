import type { MetadataRoute } from "next";
import { getCollection, filterVisible } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getCollection("posts");
  const projects = filterVisible(await getCollection("projects"));
  const store = await getCollection("store");

  const staticRoutes = [
    "",
    "/now",
    "/studio",
    "/forms/contact",
    "/forms/signin",
    "/forms/signup",
    "/forms/reset",
    "/system/colors",
    "/system/buttons",
    "/system/link",
    "/system/typography",
    "/system/overview",
    "/blog",
    "/blog/tags",
    "/projects",
    "/work",
    "/store",
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: new Date(),
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/posts/${post.slug}`,
      lastModified: post.data.pubDate ? new Date(String(post.data.pubDate)) : new Date(),
    })),
    ...projects.map((project) => ({
      url: `${SITE_URL}/projects/${project.slug}`,
      lastModified: project.data.pubDate ? new Date(String(project.data.pubDate)) : new Date(),
    })),
    ...store.map((product) => ({
      url: `${SITE_URL}/store/${product.slug}`,
      lastModified: new Date(),
    })),
  ];
}
