import { createFileRoute } from "@tanstack/react-router";
import nightCss from "@/styles/night-ref.css?url";
import { NightPortfolio } from "@/components/site/night-portfolio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Asai — Anmol Srivastava | AI Creative Automation & Engineering" },
      {
        name: "description",
        content:
          "Asai is the creative & AI engineering studio of Anmol Srivastava — featuring Attendly, MantraStra Assessment, LostLink MMMUT, QuantXplore AutoScheduler, and QuantXplore YouTube.",
      },
      {
        property: "og:title",
        content: "Asai — Anmol Srivastava | AI Creative Automation & Engineering",
      },
      {
        property: "og:description",
        content:
          "Creative direction, AI production, full-stack products, and automation systems built under Asai.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap",
      },
      { rel: "stylesheet", href: nightCss },
    ],
  }),
  component: Index,
});

function Index() {
  return <NightPortfolio />;
}
