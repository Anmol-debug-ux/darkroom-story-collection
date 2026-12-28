import { createFileRoute } from "@tanstack/react-router";
import { SimplePage } from "@/components/site/page";
import { contact } from "@/lib/content";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Asai" },
      { name: "description", content: "How Asai handles your information." },
      { property: "og:title", content: "Privacy Policy — Asai" },
      { property: "og:description", content: "How Asai handles your information." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <SimplePage scene="Legal" title="Privacy Policy">
      <p>Asai stores minimal UI preferences (such as theme) locally in your browser.</p>
      <p>
        When you submit the contact form, your name, email, subject, and message are securely saved
        in Firebase Cloud Firestore so Anmol can read and respond to your inquiry. Inquiries are
        strictly private to the site administrator and are never sold or shared with third parties.
      </p>
      <p>
        AI chat conversations stay only in the current page session and are cleared when you
        refresh. Your messages are sent to Google Gemini to generate answers and may be processed
        under Google&apos;s policies. Do not send sensitive personal information.
      </p>
      <p>
        Questions? Email{" "}
        <a className="text-gold underline" href={`mailto:${contact.email}`}>
          {contact.email}
        </a>
        .
      </p>
    </SimplePage>
  ),
});
