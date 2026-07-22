import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout } from "@/components/policy-layout";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — 3S Digital" },
      { name: "description", content: "How 3S Digital collects, uses and protects your personal data." },
      { property: "og:url", content: "/privacy" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: () => (
    <PolicyLayout eyebrow="Legal" title="Privacy Policy" updated="June 2026">
      <p>This policy explains what data 3S Digital collects when you use our website, why we collect it, and the choices you have.</p>
      <h2>Information we collect</h2>
      <ul>
        <li>Account information you provide (name, email) when subscribing or commenting.</li>
        <li>Usage data such as pages visited and approximate location, used to improve the service.</li>
        <li>Cookies for essential functionality and aggregate analytics.</li>
      </ul>
      <h2>How we use it</h2>
      <p>We use your data to deliver the newsletter and account features you request, to understand which stories resonate, and to comply with legal obligations.</p>
      <h2>Your rights</h2>
      <p>You can request access, correction or deletion of your personal data at any time by writing to <a className="text-cyan-brand underline" href="mailto:privacy@3sdigital.com">privacy@3sdigital.com</a>.</p>
      <h2>Third parties</h2>
      <p>We use a small number of vetted vendors for email delivery and analytics. We do not sell your data.</p>
    </PolicyLayout>
  ),
});
