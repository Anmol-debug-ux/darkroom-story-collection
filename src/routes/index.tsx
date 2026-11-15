import { createFileRoute } from "@tanstack/react-router";
import nightCss from "@/styles/night-ref.css?url";
import { NightPortfolio } from "@/components/site/night-portfolio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Anmol Srivastava — AI Artist & Creative Automation Specialist" },
      { name: "description", content: "AI art, design, projects and creative automation by Anmol Srivastava, Gorakhpur." },
      { property: "og:title", content: "Anmol Srivastava — AI Creative Automation Specialist" },
      { property: "og:description", content: "Creative direction, AI production, and automation systems for brands that want to move faster without looking like it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" },
      { rel: "stylesheet", href: nightCss },
    ],
  }),
  component: Index,
});

function Index() {
  return <NightPortfolio />;
}
