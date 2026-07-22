import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout } from "@/components/policy-layout";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — 3S Digital" },
      { name: "description", content: "Terms governing the use of 3S Digital's website and services." },
      { property: "og:url", content: "/terms" },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: () => (
    <PolicyLayout eyebrow="Legal" title="Terms & Conditions" updated="June 2026">
      <p>By accessing 3S Digital you agree to these terms. Please read them carefully.</p>
      <h2>Use of content</h2>
      <p>All editorial content is © 3S Digital and may not be republished, redistributed or modified without written permission. You may share links and quote brief excerpts with attribution.</p>
      <h2>User content</h2>
      <p>By submitting comments or feedback, you grant 3S Digital a non-exclusive licence to display and moderate that content.</p>
      <h2>Disclaimer</h2>
      <p>Information is provided in good faith. 3S Digital makes no warranty as to fitness for a particular purpose.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the publisher's jurisdiction. Disputes will be resolved in those courts.</p>
    </PolicyLayout>
  ),
});
