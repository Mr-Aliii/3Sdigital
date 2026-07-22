import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout } from "@/components/policy-layout";

export const Route = createFileRoute("/fact-checking-policy")({
  head: () => ({
    meta: [
      { title: "Fact-Checking Policy — 3S Digital" },
      { name: "description", content: "How 3S Digital verifies claims, documents and sources before publication." },
      { property: "og:url", content: "/fact-checking-policy" },
    ],
    links: [{ rel: "canonical", href: "/fact-checking-policy" }],
  }),
  component: () => (
    <PolicyLayout eyebrow="Trust" title="Fact-Checking Policy" updated="June 2026">
      <p>Every story published on 3S Digital is reviewed for factual accuracy by an editor before going live.</p>
      <h2>Our process</h2>
      <ul>
        <li>Reporters maintain source notes and primary documentation for every claim.</li>
        <li>Investigative pieces and 3S Originals are reviewed by a second editor and, where relevant, a domain specialist.</li>
        <li>Quotes are confirmed against original recordings or transcripts.</li>
        <li>Statistics are linked to their primary source wherever possible.</li>
      </ul>
      <h2>Visual content</h2>
      <p>Photos and video are verified for date, location and authenticity. We disclose when content has been provided by third parties.</p>
      <h2>Disputes</h2>
      <p>If a subject disputes a fact, we re-examine the evidence and publish a correction or update if warranted.</p>
    </PolicyLayout>
  ),
});
