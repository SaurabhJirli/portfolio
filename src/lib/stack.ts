/**
 * Tech stack — the tools behind the homepage `#stack` section.
 *
 * ---------------------------------------------------------------------------
 * What this list claims
 * ---------------------------------------------------------------------------
 * "Technologies I've worked with." Not expertise, not proficiency, not a skill
 * ranking. The wording in the section and the data here are both deliberately
 * modest: the owner is early in a software-development career, so a longer list
 * of weaker claims would misrepresent the work rather than impress.
 *
 * There are no levels, percentages, or "advanced/intermediate" labels anywhere,
 * and there must not be any added later — a proficiency bar cannot be honestly
 * self-assessed and reads as a boast.
 *
 * ---------------------------------------------------------------------------
 * How this list was curated
 * ---------------------------------------------------------------------------
 * The previous version listed 23 technologies gathered from everywhere in the
 * repository. That was too broad for the actual level of the work. This is a
 * deliberate cut to 16, chosen on the rule: keep a technology only if it appears
 * in real employment content, in a visible project, or is a dependency of this
 * portfolio's own source.
 *
 * `source` records the evidence for each entry so the curation can be audited or
 * reversed. Counts are occurrences across the files named in `StackSource`.
 *
 * Deliberately REMOVED from the previous 23, with reasons:
 *   JavaScript   no employment or project mention anywhere; the only support was
 *                the old marquee list, and TypeScript already covers the role.
 *   Redis        one mention in the old marquee list only.
 *   GraphQL      one mention in the old marquee list only.
 *   Fastify      one mention in the old marquee list only.
 *   Grafana      one mention in the old marquee list only.
 *   Postman      one mention in the old marquee list only.
 *   REST APIs    a protocol, not a tool; it is described in the Work section.
 *   CI/CD        a practice rather than a named technology.
 *
 * ---------------------------------------------------------------------------
 * Icons
 * ---------------------------------------------------------------------------
 * Icons are existing SVGs already committed at `public/images/stacklogos/`.
 * Nothing is installed and no icon set is added. `icon` is null where no usable
 * asset exists — those entries render as text only, which is honest and looks
 * fine, since the keycap keeps identical padding and height either way.
 *
 * Icons are decorative: `alt=""` plus `aria-hidden`, so every technology name is
 * announced from its own text and the icons are skipped. That is the same
 * arrangement the reference uses, and the opposite of the marquee this section
 * replaced, which hid its names inside `aria-hidden` and revealed them on hover.
 */

export type StackSourceFile =
  | "work/1.md"
  | "projects/1.md"
  | "projects/2.md"
  | "now/page.tsx"
  | "package.json + source";

export type StackTech = {
  id: string;
  title: string;
  /** Existing asset in `public/images/stacklogos/`, or null for text-only. */
  icon: string | null;
  /** The logo needs inverting in dark mode (light-coloured mark on a dark chip). */
  darkInvert?: boolean;
  /** Where this is evidenced. Kept so the curation stays auditable. */
  source: StackSourceFile[];
};

export const TECH_STACK: StackTech[] = [
  {
    id: "typescript",
    title: "TypeScript",
    icon: "/images/stacklogos/typescript.svg",
    source: ["now/page.tsx", "package.json + source"],
  },
  {
    id: "react",
    title: "React",
    /* Authored locally rather than copied from an icon set. The stock React
       mark is three ellipses plus a nucleus at a 1-unit stroke in a 23-unit
       viewBox, which is roughly 0.6 device pixels at the 14px chip size and
       effectively disappears. This is the same mark redrawn in the 128-unit
       viewBox and 9-unit stroke that every other asset here uses, so it holds
       up at 14px in both themes. No dependency, and nothing else in the
       directory changed. */
    icon: "/images/stacklogos/react.svg",
    source: ["package.json + source"],
  },
  {
    id: "nextjs",
    title: "Next.js",
    icon: "/images/stacklogos/nextjs.svg",
    darkInvert: true,
    source: ["now/page.tsx", "package.json + source"],
  },
  {
    id: "nodejs",
    title: "Node.js",
    icon: "/images/stacklogos/nodejs.svg",
    source: ["projects/2.md", "work/1.md"],
  },
  {
    id: "java",
    title: "Java",
    icon: "/images/stacklogos/java.svg",
    source: ["work/1.md", "projects/1.md"],
  },
  {
    id: "springboot",
    title: "Spring Boot",
    icon: "/images/stacklogos/springboot.svg",
    source: ["work/1.md", "projects/1.md"],
  },
  {
    id: "postgresql",
    title: "PostgreSQL",
    icon: "/images/stacklogos/postgresql.svg",
    source: ["work/1.md", "projects/1.md", "projects/2.md"],
  },
  {
    id: "mongodb",
    title: "MongoDB",
    icon: "/images/stacklogos/mongodb.svg",
    source: ["work/1.md", "projects/2.md"],
  },
  {
    id: "influxdb",
    title: "InfluxDB",
    icon: "/images/stacklogos/influxdb.svg",
    darkInvert: true,
    source: ["work/1.md", "projects/1.md"],
  },
  {
    id: "kafka",
    title: "Apache Kafka",
    icon: "/images/stacklogos/apachekafka.svg",
    darkInvert: true,
    source: ["work/1.md"],
  },
  {
    id: "mqtt",
    title: "MQTT",
    icon: "/images/stacklogos/mqtt.svg",
    source: ["work/1.md", "projects/1.md"],
  },
  {
    id: "docker",
    title: "Docker",
    icon: "/images/stacklogos/docker.svg",
    source: ["work/1.md", "now/page.tsx"],
  },
  {
    id: "kubernetes",
    title: "Kubernetes",
    icon: "/images/stacklogos/kubernetes.svg",
    source: ["work/1.md", "now/page.tsx"],
  },
  {
    id: "aws",
    title: "AWS",
    icon: "/images/stacklogos/aws.svg",
    source: ["now/page.tsx"],
  },
  {
    id: "azure",
    title: "Azure",
    icon: "/images/stacklogos/azure.svg",
    source: ["now/page.tsx"],
  },
  {
    id: "git",
    title: "Git",
    icon: null,
    source: ["work/1.md", "package.json + source"],
  },
];
