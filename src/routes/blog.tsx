import { createFileRoute } from "@tanstack/react-router";
import { SimplePage } from "@/components/site/page";
import { selectedWork } from "@/lib/portfolio";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Journal — Asai" },
      {
        name: "description",
        content:
          "Build logs and notes from Asai across AI, automation, Firebase, and full-stack apps.",
      },
      { property: "og:title", content: "Journal — Asai" },
      {
        property: "og:description",
        content:
          "Build logs from Attendly, MantraStra Assessment, LostLink MMMUT, and QuantXplore.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Blog,
});

function Blog() {
  return (
    <SimplePage
      scene="Build Logs"
      title={
        <>
          The <span className="text-gold-grad">Journal.</span>
        </>
      }
    >
      <p className="max-w-2xl text-base text-muted-foreground">
        Engineering and creative notes behind the products shipped under Asai.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {selectedWork.map((project) => (
          <article key={project.id} className="glass rounded-2xl p-6">
            <div className="eyebrow text-[10px]">
              {project.category} · {project.year}
            </div>
            <h2 className="font-display mt-3 text-3xl text-foreground">{project.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{project.summary}</p>
            <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
              {project.points.map((pt) => (
                <li key={pt}>— {pt}</li>
              ))}
            </ul>
            {project.href && (
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex text-xs font-mono uppercase tracking-wider text-gold hover:underline"
              >
                {project.linkLabel ?? "Open project"} ↗
              </a>
            )}
          </article>
        ))}
      </div>
    </SimplePage>
  );
}
