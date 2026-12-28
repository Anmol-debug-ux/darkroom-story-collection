import { createFileRoute } from "@tanstack/react-router";
import { SimplePage } from "@/components/site/page";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms — Asai" },
      { name: "description", content: "Terms of use for Asai by Anmol Srivastava." },
      { property: "og:title", content: "Terms — Asai" },
      { property: "og:description", content: "Terms of use for Asai by Anmol Srivastava." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <SimplePage scene="Legal" title="Terms">
      <p>
        All work shown on Asai is © Asai · Anmol Srivastava unless stated otherwise and may not be
        reused without permission.
      </p>
      <p>
        Project scope, pricing, and timelines are agreed individually in writing before any
        engagement begins.
      </p>
    </SimplePage>
  ),
});
