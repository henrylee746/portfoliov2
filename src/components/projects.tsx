import { cn } from "@/lib/utils";
import Link from "next/link";

interface ProjectEntry {
  name: string;
  description: string;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
}

const projects: ProjectEntry[] = [
  {
    name: "ottawamcp",
    description:
      "Open-source MCP server giving AI assistants 10 tools over OC Transpo/STO timetables, live buses, and trip planning, plus GTFS-RT delay history; published to npm, hosted on Fly.io with CI/CD. Wrote a 36-question eval (3 runs per model): accuracy rose from 13% to 98% with the server.",
    tags: [
      "TypeScript",
      "Node.js",
      "MCP",
      "SQLite",
      "GTFS-RT",
      "Next.js",
      "Fly.io",
    ],
    liveUrl: "https://ottawa-trip-planner.fly.dev",
    githubUrl: "https://github.com/henrylee746/ottawamcp",
  },
  {
    name: "JOCA - Community Website (CUBlueprint)",
    description:
      "Community website for the Jamaican Ottawa Community Association. Includes member registration, elections voting, and recurring billing via Stripe.",
    tags: [
      "Next.js",
      "TypeScript",
      "Stripe",
      "Apollo GraphQL",
      "Strapi",
      "Supabase",
    ],
    liveUrl: "https://joca-bay.vercel.app/",
    githubUrl: "https://github.com/Carleton-Blueprint/JOCA",
  },
  {
    name: "Jenkins Contributor Spotlight",
    description:
      "Four merged pull requests to the Jenkins Contributor Spotlight open-source app, focused on profile UI.",
    tags: ["React", "Open Source"],
    githubUrl: "https://github.com/jenkins-infra/contributor-spotlight",
  },
];

export function Projects() {
  return (
    <section className="w-full mt-8">
      <h2 className="text-[11px] font-semibold tracking-widest uppercase text-muted-foreground mb-4">
        Projects
      </h2>
      <div>
        {projects.map((project, index) => (
          <div
            key={project.name}
            className={cn(
              "py-[18px] border-t border-border",
              index === projects.length - 1 && "border-b border-border",
            )}
          >
            {/* Header row */}
            <div className="flex justify-between items-start mb-1.5">
              <h3 className="text-sm font-semibold text-foreground">
                {project.name}
              </h3>
              <div className="flex gap-3 shrink-0 ml-4">
                {project.liveUrl && (
                  <Link
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    ↗ Live
                  </Link>
                )}
                {project.githubUrl && (
                  <Link
                    href={project.githubUrl}
                    className="text-[13px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    GitHub
                  </Link>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-muted-foreground/80 leading-relaxed mb-2.5">
              {project.description}
            </p>

            {/* Tech tags */}
            <div className="flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-muted text-muted-foreground rounded-full border border-border px-2 py-0.5"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
