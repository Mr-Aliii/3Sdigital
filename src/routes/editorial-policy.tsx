import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout } from "@/components/policy-layout";

export const Route = createFileRoute("/editorial-policy")({
  head: () => ({
    meta: [
      { title: "Editorial Policy — 3S Digital" },
      { name: "description", content: "How 3S Digital reports, sources, and edits stories. Our editorial standards in full." },
      { property: "og:url", content: "/editorial-policy" },
    ],
    links: [{ rel: "canonical", href: "/editorial-policy" }],
  }),
  component: () => (
    <PolicyLayout eyebrow="Trust" title="Editorial Policy" updated="June 2026">
      <p>3S Digital is an independent newsroom. Our editorial decisions are made by editors, free from political, commercial or ownership interference.</p>
      <h2>Independence</h2>
      <p>We do not accept gifts, paid travel, or inducements that could influence reporting. Sponsored content is always clearly labelled and editorially separate.</p>
      <h2>Sourcing</h2>
      <ul>
        <li>Every factual claim must be attributable to a named source, document, or recording.</li>
        <li>Anonymous sourcing requires editor approval and a documented justification.</li>
        <li>We give subjects of critical reporting a meaningful right of reply before publication.</li>
      </ul>
      <h2>Conflicts of Interest</h2>
      <p>Reporters disclose any financial, personal or political conflicts to their editors. We will not assign stories where a meaningful conflict exists.</p>
      <h2>AI Use</h2>
      <p>Generative AI is never used to write a story without human authorship. Where AI is used for translation, transcription or research, it is verified by a human editor before publication.</p>
    </PolicyLayout>
  ),
});
