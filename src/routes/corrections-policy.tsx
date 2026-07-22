import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout } from "@/components/policy-layout";

export const Route = createFileRoute("/corrections-policy")({
  head: () => ({
    meta: [
      { title: "Corrections Policy — 3S Digital" },
      { name: "description", content: "How 3S Digital handles errors, updates and corrections to published stories." },
      { property: "og:url", content: "/corrections-policy" },
    ],
    links: [{ rel: "canonical", href: "/corrections-policy" }],
  }),
  component: () => (
    <PolicyLayout eyebrow="Trust" title="Corrections Policy" updated="June 2026">
      <p>When we get something wrong, we correct it openly, promptly and on the same page where the error appeared.</p>
      <h2>How to report an error</h2>
      <p>Email <a className="text-cyan-brand underline" href="mailto:corrections@3sdigital.com">corrections@3sdigital.com</a> with the article URL and a description of the issue.</p>
      <h2>How we correct</h2>
      <ul>
        <li>Factual errors are corrected with a visible note explaining what was changed and when.</li>
        <li>Significant updates that change the meaning of a story are clearly flagged.</li>
        <li>Minor copy edits are made silently within 24 hours of publication.</li>
      </ul>
      <h2>Retractions</h2>
      <p>In rare cases where a story cannot be substantiated, we retract it with a public explanation that remains permanently linked.</p>
    </PolicyLayout>
  ),
});
