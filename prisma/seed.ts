import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

const prisma = new PrismaClient();

const IMAGE_MAP: Record<string, string> = {
  "global-summit-rewrites-trade-rules": "/images/news-world.jpg",
  "election-results-shake-coalition": "/images/news-politics.jpg",
  "champions-final-late-winner": "/images/news-sports.jpg",
  "the-quiet-rise-of-third-place-cafes": "/images/news-lifestyle.jpg",
  "inside-the-shell-companies": "/images/news-originals.jpg",
  "ai-models-and-the-newsroom": "/images/news-tech.jpg",
  "central-bank-rate-pause-signals": "/images/news-business.jpg",
  "the-anatomy-of-a-modern-disinfo-campaign": "/images/news-tech.jpg",
  "opinion-the-case-for-slow-news": "/images/news-lifestyle.jpg",
};

function copyAssets() {
  const srcDir = join(process.cwd(), "src", "assets");
  const destDir = join(process.cwd(), "public", "images");
  if (!existsSync(srcDir)) return;
  mkdirSync(destDir, { recursive: true });
  for (const file of readdirSync(srcDir)) {
    if (/\.(jpg|jpeg|png|webp)$/i.test(file)) {
      cpSync(join(srcDir, file), join(destDir, file), { force: true });
    }
  }
}

async function main() {
  copyAssets();

  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@3sdigital.com";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin123";
  const hashed = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    create: { email: adminEmail, password: hashed, name: "Admin", role: "ADMIN" },
    update: { password: hashed, name: "Admin", role: "ADMIN" },
  });

  const authors = [
    { slug: "ayesha-rahman", name: "Ayesha Rahman", role: "Senior Political Correspondent", initials: "AR", bio: "Twelve years covering parliament, elections, and constitutional affairs across South Asia.", twitter: "#", linkedin: "#" },
    { slug: "daniel-okafor", name: "Daniel Okafor", role: "Sports Editor", initials: "DO", bio: "Former athlete turned editor. Specialises in cricket, football and the business of sport.", twitter: "#" },
    { slug: "mira-kapoor", name: "Mira Kapoor", role: "Lifestyle & Culture Lead", initials: "MK", bio: "Writes on culture, identity, and the way cities shape modern life.", twitter: "#" },
    { slug: "jonas-weber", name: "Jonas Weber", role: "Investigations Lead, 3S Originals", initials: "JW", bio: "Award-winning investigative reporter focused on power, money and accountability.", linkedin: "#" },
    { slug: "lina-haddad", name: "Lina Haddad", role: "Technology Correspondent", initials: "LH", bio: "Reporting on AI, cybersecurity, and the platforms that move the internet.", twitter: "#" },
    { slug: "victor-amaral", name: "Victor Amaral", role: "Markets & Business", initials: "VA", bio: "Markets, macro and the people behind the trades.", linkedin: "#" },
  ];

  const authorIds: Record<string, string> = {};
  for (const author of authors) {
    const row = await prisma.author.upsert({
      where: { slug: author.slug },
      create: author,
      update: author,
    });
    authorIds[author.slug] = row.id;
  }

  const articles = [
    {
      slug: "global-summit-rewrites-trade-rules",
      title: "Global Summit Rewrites Trade Rules in Landmark 14-Hour Session",
      subtitle: "Negotiators from 38 nations agreed on a digital tariff framework after a marathon overnight standoff.",
      excerpt: "Negotiators from 38 nations agreed on a digital tariff framework after a marathon overnight standoff that pulled in last-minute concessions on data flows.",
      body: [
        "After fourteen hours of locked-door negotiations, delegates emerged with what officials are calling the most significant rewrite of cross-border trade rules in a generation.",
        "The deal hinges on three pillars: a unified digital services tariff, accelerated dispute resolution, and a new compliance backbone for AI-generated content moving across borders.",
        "Markets opened cautiously higher, with technology and logistics stocks leading early gains as traders parsed the implications for global supply chains.",
      ],
      category: "World",
      tags: ["trade", "diplomacy", "markets"],
      authorSlug: "ayesha-rahman",
      publishedAt: "2026-06-18T07:30:00Z",
      readMinutes: 6,
      isBreaking: true,
      views: 48210,
    },
    {
      slug: "election-results-shake-coalition",
      title: "Election Results Shake Ruling Coalition as Independents Surge",
      subtitle: "A wave of first-time independents has redrawn the political map.",
      excerpt: "A wave of first-time independents has redrawn the political map and forced talks of an unprecedented power-sharing arrangement.",
      body: ["Final tallies confirmed an 11% swing toward independent candidates.", "Coalition leaders are now meeting behind closed doors to negotiate a new majority."],
      category: "Politics",
      tags: ["elections", "coalition"],
      authorSlug: "ayesha-rahman",
      publishedAt: "2026-06-18T05:10:00Z",
      readMinutes: 5,
      views: 32104,
    },
    {
      slug: "champions-final-late-winner",
      title: "Champions Final Decided by 94th-Minute Strike in Stoppage-Time Drama",
      subtitle: "A controversial VAR review preceded the goal that sealed a continental title.",
      excerpt: "A controversial VAR review preceded the goal that sealed a continental title — and rewrote the careers of two managers in a single night.",
      body: ["The decisive moment came deep into stoppage time.", "Both managers spoke about the VAR review afterwards, with sharply different views."],
      category: "Sports",
      tags: ["football", "champions"],
      authorSlug: "daniel-okafor",
      publishedAt: "2026-06-17T22:00:00Z",
      readMinutes: 4,
      views: 56880,
    },
    {
      slug: "the-quiet-rise-of-third-place-cafes",
      title: "The Quiet Rise of 'Third Place' Cafés Reshaping City Mornings",
      subtitle: "Why a new generation of independent cafés is winning back the morning crowd.",
      excerpt: "Why a new generation of independent cafés is winning back the morning crowd from chains and co-working giants.",
      body: ["A walk through five cities reveals the same pattern: small, design-led cafés filling a gap that chains have widened."],
      category: "Lifestyle",
      tags: ["culture", "cities"],
      authorSlug: "mira-kapoor",
      publishedAt: "2026-06-17T16:20:00Z",
      readMinutes: 7,
      views: 18432,
    },
    {
      slug: "inside-the-shell-companies",
      title: "Inside the Shell Companies Behind a $400M Procurement Scandal",
      subtitle: "A six-month investigation into the paper trail of a public-works contract.",
      excerpt: "A six-month investigation traces the paper trail of a public-works contract through three jurisdictions and seventeen front companies.",
      body: ["Documents obtained by 3S Digital reveal a coordinated network of shell companies.", "The trail leads through three jurisdictions and seventeen entities, several of which list the same nominal director."],
      category: "3S Originals",
      tags: ["investigation", "corruption"],
      authorSlug: "jonas-weber",
      publishedAt: "2026-06-17T09:00:00Z",
      readMinutes: 14,
      isOriginal: true,
      views: 71290,
    },
    {
      slug: "ai-models-and-the-newsroom",
      title: "AI Models Are Quietly Rewriting the Newsroom Stack",
      subtitle: "How editors are integrating generative tools without compromising trust.",
      excerpt: "Editors at six major outlets describe how they integrate generative tools without compromising on verification or trust.",
      body: ["The shift is less about replacing journalists and more about compressing the time between an event and a verified story."],
      category: "Technology",
      tags: ["ai", "media"],
      authorSlug: "lina-haddad",
      publishedAt: "2026-06-17T11:45:00Z",
      readMinutes: 9,
      views: 22014,
    },
    {
      slug: "central-bank-rate-pause-signals",
      title: "Central Bank Pause Signals a Sharper Pivot Than Markets Expected",
      subtitle: "Forward guidance shifts the rate path for the rest of the year.",
      excerpt: "Forward guidance shifts the rate path for the rest of the year, with implications for housing, lending and currency markets.",
      body: ["The decision held rates steady, but the language in the accompanying statement was the real news."],
      category: "Business",
      tags: ["markets", "rates"],
      authorSlug: "victor-amaral",
      publishedAt: "2026-06-17T13:15:00Z",
      readMinutes: 5,
      views: 15880,
    },
    {
      slug: "the-anatomy-of-a-modern-disinfo-campaign",
      title: "Exclusive: The Anatomy of a Modern Disinformation Campaign",
      subtitle: "An eight-week investigation maps the playbook used to shape public opinion online.",
      excerpt: "An eight-week investigation maps the playbook used to shape public opinion online, from inception to amplification.",
      body: ["Our team analysed more than 12,000 posts across four platforms to identify the hand-offs."],
      category: "3S Originals",
      tags: ["investigation", "disinformation"],
      authorSlug: "jonas-weber",
      publishedAt: "2026-06-15T10:00:00Z",
      readMinutes: 18,
      isOriginal: true,
      views: 41203,
    },
    {
      slug: "opinion-the-case-for-slow-news",
      title: "Opinion: The Case for Slow News in a Speed-Obsessed World",
      subtitle: "Why depth — not velocity — will decide which newsrooms survive the next decade.",
      excerpt: "Why depth — not velocity — will decide which newsrooms survive the next decade.",
      body: ["The fastest take is rarely the most useful one."],
      category: "Opinion",
      tags: ["opinion", "media"],
      authorSlug: "mira-kapoor",
      publishedAt: "2026-06-16T08:00:00Z",
      readMinutes: 6,
      views: 9820,
    },
  ];

  for (const article of articles) {
    const { authorSlug, ...rest } = article;
    await prisma.article.upsert({
      where: { slug: article.slug },
      create: {
        ...rest,
        body: rest.body,
        imageUrl: IMAGE_MAP[article.slug] ?? "/images/news-politics.jpg",
        authorId: authorIds[authorSlug],
        publishedAt: new Date(article.publishedAt),
        status: "PUBLISHED",
      },
      update: {
        ...rest,
        body: rest.body,
        imageUrl: IMAGE_MAP[article.slug] ?? "/images/news-politics.jpg",
        authorId: authorIds[authorSlug],
        publishedAt: new Date(article.publishedAt),
        status: "PUBLISHED",
      },
    });
  }

  const podcasts = [
    { youtubeId: "dQw4w9WgXcQ", title: "The Stream — Episode 14: Trade Wars 2.0", category: "Politics", description: "What the new digital tariff framework means for global supply chains." },
    { youtubeId: "9bZkp7q19f0", title: "Anatomy of an Investigation", category: "3S Originals", description: "Jonas Weber walks through eight weeks inside a disinformation campaign." },
    { youtubeId: "kJQP7kiw5Fk", title: "Markets Unfiltered: The Rate Pivot", category: "Business", description: "Victor Amaral on the central bank pause and what comes next." },
    { youtubeId: "L_jWHffIx5E", title: "Game Time: Stoppage-Time Drama", category: "Sports", description: "Inside that 94th-minute strike that changed two managerial careers." },
    { youtubeId: "fJ9rUzIMcZQ", title: "Cities & Coffee", category: "Lifestyle", description: "Mira Kapoor on the quiet rise of third-place cafés." },
    { youtubeId: "OPf0YbXqDm0", title: "AI in the Newsroom", category: "Technology", description: "How editors are integrating generative tools responsibly." },
  ];

  await prisma.podcast.deleteMany();
  await prisma.podcast.createMany({ data: podcasts });

  const breakingHeadlines = [
    { title: "Global Summit Rewrites Trade Rules in Landmark 14-Hour Session", category: "World", linkUrl: "/article/global-summit-rewrites-trade-rules", sortOrder: 0 },
    { title: "Election Results Shake Ruling Coalition as Independents Surge", category: "Politics", linkUrl: "/article/election-results-shake-coalition", sortOrder: 1 },
    { title: "Champions Final Decided by 94th-Minute Strike in Stoppage-Time Drama", category: "Sports", linkUrl: "/article/champions-final-late-winner", sortOrder: 2 },
    { title: "The Quiet Rise of 'Third Place' Cafés Reshaping City Mornings", category: "Lifestyle", linkUrl: "/article/the-quiet-rise-of-third-place-cafes", sortOrder: 3 },
    { title: "Inside the Shell Companies Behind a $400M Procurement Scandal", category: "3S Originals", linkUrl: "/article/inside-the-shell-companies", sortOrder: 4 },
    { title: "AI Models Are Quietly Rewriting the Newsroom Stack", category: "Technology", linkUrl: "/article/ai-models-and-the-newsroom", sortOrder: 5 },
  ];

  await prisma.breakingHeadline.deleteMany();
  await prisma.breakingHeadline.createMany({ data: breakingHeadlines });

  console.log("Seed complete.");
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
