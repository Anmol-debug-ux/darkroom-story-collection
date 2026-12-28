import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/site/chat-workspace";

export const Route = createFileRoute("/chat/")({
  head: () => ({
    meta: [
      { title: "AI Chat — Asai" },
      {
        name: "description",
        content:
          "Talk with the Asai Gemini-powered AI assistant about Anmol’s projects, creative work, and automation.",
      },
      { property: "og:title", content: "AI Chat — Asai" },
      { property: "og:description", content: "A creative conversation with Asai’s AI assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ChatWorkspace key="new" />,
});
