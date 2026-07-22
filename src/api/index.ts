import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";
import multer from "multer";
import crypto from "crypto";
import path from "path";
import fs from "fs";

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.API_PORT || 3001;
const isDev = process.env.NODE_ENV !== "production";

// --- Fix #6: Security Headers (Helmet) ---
app.use(
  helmet({
    contentSecurityPolicy: false, // Disabled to avoid breaking frontend asset loading
    crossOriginEmbedderPolicy: false,
  }),
);

// --- Fix #4: Restrict CORS to specific origins ---
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:4173",
  "https://www.3sdigital.com",
  "https://3sdigital.com",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

// --- Fix #14: Request body size limit ---
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// --- Fix #5: Rate Limiting ---
const loginLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  message: { error: "Too many login attempts, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

const mutationLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { error: "Too many requests, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

const generalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 120,
  message: { error: "Too many requests, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", generalLimiter);
app.use("/api/admin/login", loginLimiter);
app.use("/api/newsletter", mutationLimiter);
app.use("/api/contact", mutationLimiter);

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "public", "images");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// --- Fix #11: File upload with content verification ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const baseName = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9]/g, "-")
      .toLowerCase()
      .slice(0, 30);
    cb(null, `${baseName}-${uniqueSuffix}${ext}`);
  },
});

const MAGIC_BYTES: Record<string, number[]> = {
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/png": [0x89, 0x50, 0x4e, 0x47],
  "image/gif": [0x47, 0x49, 0x46, 0x38],
  "image/webp": [0x52, 0x49, 0x46, 0x46], // RIFF header
};

const fileFilter = (
  req: express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed (JPEG, PNG, GIF, WebP)"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

function verifyFileMagicBytes(filePath: string, expectedMime: string): boolean {
  const expectedSignature = MAGIC_BYTES[expectedMime];
  if (!expectedSignature) return false;

  try {
    const fd = fs.openSync(filePath, "r");
    const buffer = Buffer.alloc(expectedSignature.length);
    fs.readSync(fd, buffer, 0, expectedSignature.length, 0);
    fs.closeSync(fd);
    return expectedSignature.every((byte, i) => buffer[i] === byte);
  } catch {
    return false;
  }
}

// --- Fix #10: Zod validation schemas for admin routes ---
const articleSchema = z.object({
  title: z.string().min(1).max(500),
  subtitle: z.string().max(500).optional().default(""),
  excerpt: z.string().min(1).max(2000),
  body: z.any(),
  category: z.string().min(1).max(100),
  tags: z.array(z.string()).optional().default([]),
  image: z.string().max(1000).optional(),
  imageUrl: z.string().max(1000).optional(),
  authorId: z.string().min(1),
  publishedAt: z.string().optional(),
  readMinutes: z.number().int().min(1).max(120).optional(),
  isBreaking: z.boolean().optional().default(false),
  isOriginal: z.boolean().optional().default(false),
  views: z.number().int().min(0).optional().default(0),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional().default("DRAFT"),
  slug: z.string().max(200).optional().default(""),
});

const authorSchema = z.object({
  name: z.string().min(1).max(200),
  role: z.string().min(1).max(100),
  bio: z.string().max(2000).optional().default(""),
  initials: z.string().max(10).optional().default(""),
  twitter: z.string().max(200).optional(),
  linkedin: z.string().max(200).optional(),
});

const podcastSchema = z.object({
  youtubeId: z.string().min(1).max(50),
  title: z.string().min(1).max(500),
  category: z.string().min(1).max(100),
  description: z.string().max(2000).optional().default(""),
});

const breakingSchema = z.object({
  title: z.string().min(1).max(500),
  category: z.string().max(100).optional().default("Breaking"),
  linkUrl: z.string().max(1000).optional().default(""),
  sortOrder: z.number().int().min(0).max(1000).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Public validation schemas
const emailSchema = z.string().email();
const contactSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(2000),
});

// --- Fix #1, #15: Server-side Authentication Middleware (reads from cookie OR Authorization header) ---
const COOKIE_NAME = "admin_token";

async function authenticateToken(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) {
  // Read token from httpOnly cookie first, then fallback to Authorization header
  const cookieToken = req.cookies?.[COOKIE_NAME];
  const authHeader = req.headers.authorization;
  const token =
    cookieToken || (authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null);

  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!session) {
      return res.status(401).json({ error: "Invalid session" });
    }

    if (new Date() > session.expiresAt) {
      await prisma.session.delete({ where: { id: session.id } });
      res.clearCookie(COOKIE_NAME);
      return res.status(401).json({ error: "Session expired" });
    }

    (req as any).user = session.user;
    (req as any).sessionId = session.id;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Authentication failed" });
  }
}

// Helper functions
function mapArticle(article: any) {
  let bodyArray: string[] = [];
  if (typeof article.body === "string") {
    bodyArray = [article.body];
  } else if (Array.isArray(article.body)) {
    bodyArray = article.body;
  } else if (typeof article.body === "object" && article.body !== null) {
    if (article.body.content && Array.isArray(article.body.content)) {
      bodyArray = article.body.content.map((block: any) => {
        if (typeof block === "string") return block;
        if (block.children) {
          return block.children
            .map((child: any) => {
              if (typeof child === "string") return child;
              return child.text || "";
            })
            .join("");
        }
        return JSON.stringify(block);
      });
    } else {
      bodyArray = [JSON.stringify(article.body)];
    }
  }

  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    subtitle: article.subtitle,
    excerpt: article.excerpt,
    body: bodyArray,
    category: article.category,
    tags: article.tags,
    image: article.imageUrl,
    authorId: article.authorId,
    authorSlug: article.author?.slug || "",
    authorName: article.author?.name || "",
    authorInitials: article.author?.initials || "",
    publishedAt: article.publishedAt.toISOString(),
    readMinutes: article.readMinutes,
    views: article.views,
    isBreaking: article.isBreaking,
    isOriginal: article.isOriginal,
    status: article.status,
  };
}

function mapAuthor(author: any) {
  return {
    id: author.id,
    slug: author.slug,
    name: author.name,
    role: author.role,
    bio: author.bio,
    initials: author.initials,
    twitter: author.twitter,
    linkedin: author.linkedin,
    articleCount: author._count?.articles || 0,
  };
}

function mapPodcast(podcast: any) {
  return {
    id: podcast.id,
    youtubeId: podcast.youtubeId,
    title: podcast.title,
    category: podcast.category,
    description: podcast.description,
    createdAt: podcast.createdAt.toISOString(),
  };
}

function mapBreakingHeadline(headline: any) {
  return {
    id: headline.id,
    title: headline.title,
    category: headline.category,
    linkUrl: headline.linkUrl,
    sortOrder: headline.sortOrder,
    isActive: headline.isActive,
  };
}

// Public Routes - Articles
app.get("/api/articles", async (req, res) => {
  try {
    const articles = await prisma.article.findMany({
      where: { status: "PUBLISHED" },
      include: { author: true },
      orderBy: { publishedAt: "desc" },
    });
    res.json(articles.map(mapArticle));
  } catch (error) {
    console.error("Error fetching articles:", error);
    res.status(500).json({ error: "Failed to fetch articles" });
  }
});

app.get("/api/articles/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const article = await prisma.article.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: { author: true },
    });

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    await prisma.article.update({
      where: { id: article.id },
      data: { views: { increment: 1 } },
    });

    res.json(mapArticle({ ...article, views: article.views + 1 }));
  } catch (error) {
    console.error("Error fetching article:", error);
    res.status(500).json({ error: "Failed to fetch article" });
  }
});

app.get("/api/articles/category/:category", async (req, res) => {
  try {
    const { category } = req.params;
    const articles = await prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        category: { equals: category, mode: "insensitive" },
      },
      include: { author: true },
      orderBy: { publishedAt: "desc" },
    });
    res.json(articles.map(mapArticle));
  } catch (error) {
    console.error("Error fetching articles by category:", error);
    res.status(500).json({ error: "Failed to fetch articles" });
  }
});

app.get("/api/articles/author/:authorSlug", async (req, res) => {
  try {
    const { authorSlug } = req.params;
    const articles = await prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        author: { slug: authorSlug },
      },
      include: { author: true },
      orderBy: { publishedAt: "desc" },
    });
    res.json(articles.map(mapArticle));
  } catch (error) {
    console.error("Error fetching articles by author:", error);
    res.status(500).json({ error: "Failed to fetch articles" });
  }
});

app.get("/api/search", async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== "string") {
      return res.json([]);
    }

    const term = q.trim();
    const articles = await prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: term, mode: "insensitive" } },
          { excerpt: { contains: term, mode: "insensitive" } },
          { category: { contains: term, mode: "insensitive" } },
        ],
      },
      include: { author: true },
      orderBy: { publishedAt: "desc" },
      take: 50,
    });
    res.json(articles.map(mapArticle));
  } catch (error) {
    console.error("Error searching articles:", error);
    res.status(500).json({ error: "Failed to search articles" });
  }
});

// Public Routes - Authors
app.get("/api/authors", async (req, res) => {
  try {
    const authors = await prisma.author.findMany({
      orderBy: { name: "asc" },
    });
    res.json(authors.map(mapAuthor));
  } catch (error) {
    console.error("Error fetching authors:", error);
    res.status(500).json({ error: "Failed to fetch authors" });
  }
});

app.get("/api/authors/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const author = await prisma.author.findUnique({
      where: { slug },
    });

    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }

    res.json(mapAuthor(author));
  } catch (error) {
    console.error("Error fetching author:", error);
    res.status(500).json({ error: "Failed to fetch author" });
  }
});

// Public Routes - Podcasts
app.get("/api/podcasts", async (req, res) => {
  try {
    const podcasts = await prisma.podcast.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(podcasts.map(mapPodcast));
  } catch (error) {
    console.error("Error fetching podcasts:", error);
    res.status(500).json({ error: "Failed to fetch podcasts" });
  }
});

// Public Routes - Breaking Headlines
app.get("/api/breaking", async (req, res) => {
  try {
    const headlines = await prisma.breakingHeadline.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    res.json(headlines.map(mapBreakingHeadline));
  } catch (error) {
    console.error("Error fetching breaking headlines:", error);
    res.status(500).json({ error: "Failed to fetch breaking headlines" });
  }
});

// Newsletter Subscription
app.post("/api/newsletter", async (req, res) => {
  try {
    const { email } = req.body;
    const validatedEmail = emailSchema.parse(email);

    await prisma.newsletterSubscriber.upsert({
      where: { email: validatedEmail.toLowerCase() },
      create: { email: validatedEmail.toLowerCase() },
      update: {},
    });

    res.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid email address" });
    }
    console.error("Error subscribing to newsletter:", error);
    res.status(500).json({ error: "Failed to subscribe" });
  }
});

// Contact Form
app.post("/api/contact", async (req, res) => {
  try {
    const data = contactSchema.parse(req.body);

    await prisma.contactMessage.create({ data });

    res.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: error.errors });
    }
    console.error("Error submitting contact form:", error);
    res.status(500).json({ error: "Failed to submit message" });
  }
});

// Sitemap Data
app.get("/api/sitemap", async (req, res) => {
  try {
    const [articles, authors] = await Promise.all([
      prisma.article.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, publishedAt: true },
        orderBy: { publishedAt: "desc" },
      }),
      prisma.author.findMany({ select: { slug: true } }),
    ]);

    res.json({
      articles: articles.map((a) => ({
        slug: a.slug,
        publishedAt: a.publishedAt.toISOString(),
      })),
      authors: authors.map((a) => ({ slug: a.slug })),
    });
  } catch (error) {
    console.error("Error fetching sitemap data:", error);
    res.status(500).json({ articles: [], authors: [] });
  }
});

// ============================================================
// ADMIN ROUTES
// ============================================================

// --- Fix #7, #8, #9: Secure login (bcrypt, crypto token, no debug logs) ---
app.post("/api/admin/login", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const { email, password } = parsed.data;

    // Try DB-first auth: find user by email and verify bcrypt hash
    const dbUser = await prisma.user.findUnique({ where: { email } });

    if (dbUser) {
      const validPassword = await bcrypt.compare(password, dbUser.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Generate cryptographically secure token
      const token = crypto.randomBytes(32).toString("hex");

      const session = await prisma.session.create({
        data: {
          token,
          userId: dbUser.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });

      // --- Fix #15: Set httpOnly cookie for production ---
      res.cookie(COOKIE_NAME, session.token, {
        httpOnly: true,
        secure: !isDev,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: "/",
      });

      return res.json({
        token: session.token, // Also return token in body for Authorization header fallback
        user: { email: dbUser.email, name: dbUser.name, role: dbUser.role },
      });
    }

    // Bootstrap: if no user in DB, check env vars for initial setup
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (email !== adminEmail || password !== adminPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Create admin user in DB with hashed password
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: "Admin",
        role: "ADMIN",
      },
    });

    const token = crypto.randomBytes(32).toString("hex");

    const session = await prisma.session.create({
      data: {
        token,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // --- Fix #15: Set httpOnly cookie for production ---
    res.cookie(COOKIE_NAME, session.token, {
      httpOnly: true,
      secure: !isDev,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.json({
      token: session.token, // Also return token in body for Authorization header fallback
      user: { email: user.email, name: user.name, role: user.role },
    });
  } catch (error) {
    console.error("Login error");
    res.status(500).json({ error: "Login failed" });
  }
});

// --- Fix #13: Logout endpoint with session invalidation + cookie clear ---
app.post("/api/admin/logout", authenticateToken, async (req, res) => {
  try {
    const sessionId = (req as any).sessionId;
    if (sessionId) {
      await prisma.session.delete({ where: { id: sessionId } });
    }
  } catch {
    // Continue even if DB delete fails
  }
  res.clearCookie(COOKIE_NAME, { path: "/" });
  res.json({ ok: true });
});

// --- Fix #18: Server-side auth verification endpoint ---
app.get("/api/admin/me", authenticateToken, async (req, res) => {
  const user = (req as any).user;
  if (!user) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  res.json({
    email: user.email,
    name: user.name,
    role: user.role,
  });
});

// All admin routes below require authentication
app.use("/api/admin", authenticateToken);

// Admin Routes - Dashboard
app.get("/api/admin/dashboard", async (req, res) => {
  try {
    const [
      articles,
      publishedCount,
      draftCount,
      authors,
      podcasts,
      subscribers,
      messages,
      breaking,
      totalViews,
    ] = await Promise.all([
      prisma.article.findMany({
        take: 5,
        orderBy: { updatedAt: "desc" },
        include: { author: true },
      }),
      prisma.article.count({ where: { status: "PUBLISHED" } }),
      prisma.article.count({ where: { status: "DRAFT" } }),
      prisma.author.count(),
      prisma.podcast.count(),
      prisma.newsletterSubscriber.count(),
      prisma.contactMessage.count(),
      prisma.breakingHeadline.count({ where: { isActive: true } }),
      prisma.article.aggregate({ _sum: { views: true } }),
    ]);

    res.json({
      stats: {
        articles: publishedCount + draftCount,
        published: publishedCount,
        drafts: draftCount,
        authors,
        podcasts,
        subscribers,
        messages,
        breaking,
        totalViews: totalViews._sum.views || 0,
      },
      recentArticles: articles.map((a: any) => ({
        id: a.id,
        title: a.title,
        slug: a.slug,
        status: a.status,
        category: a.category,
        authorName: a.author?.name || "",
        publishedAt: a.publishedAt?.toISOString() || a.updatedAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
      })),
      reminders: {
        scheduledCount: 0,
        scheduledArticles: [],
        staleDraftCount: 0,
        staleDrafts: [],
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard");
    res.status(500).json({ error: "Failed to fetch dashboard" });
  }
});

// Admin Routes - Stats
app.get("/api/admin/stats", async (req, res) => {
  try {
    const [
      articles,
      publishedCount,
      draftCount,
      authors,
      podcasts,
      subscribers,
      messages,
      breaking,
      totalViews,
    ] = await Promise.all([
      prisma.article.count(),
      prisma.article.count({ where: { status: "PUBLISHED" } }),
      prisma.article.count({ where: { status: "DRAFT" } }),
      prisma.author.count(),
      prisma.podcast.count(),
      prisma.newsletterSubscriber.count(),
      prisma.contactMessage.count(),
      prisma.breakingHeadline.count({ where: { isActive: true } }),
      prisma.article.aggregate({ _sum: { views: true } }),
    ]);

    res.json({
      articles,
      published: publishedCount,
      drafts: draftCount,
      authors,
      podcasts,
      subscribers,
      messages,
      breaking,
      totalViews: totalViews._sum.views || 0,
    });
  } catch (error) {
    console.error("Error fetching stats");
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// Admin Routes - Articles
app.get("/api/admin/articles", async (req, res) => {
  try {
    const articles = await prisma.article.findMany({
      include: { author: true },
      orderBy: { updatedAt: "desc" },
    });
    res.json(articles.map(mapArticle));
  } catch (error) {
    console.error("Error fetching admin articles");
    res.status(500).json({ error: "Failed to fetch articles" });
  }
});

app.get("/api/admin/articles/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const article = await prisma.article.findUnique({
      where: { id },
      include: { author: true },
    });
    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }
    res.json(mapArticle(article));
  } catch (error) {
    console.error("Error fetching article");
    res.status(500).json({ error: "Failed to fetch article" });
  }
});

// --- Fix #10: Zod validation on article create/update ---
app.post("/api/admin/articles", async (req, res) => {
  try {
    const parsed = articleSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid article data", details: parsed.error.errors });
    }

    const d = parsed.data;
    const slug =
      d.slug ||
      d.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const article = await prisma.article.create({
      data: {
        title: d.title,
        subtitle: d.subtitle,
        excerpt: d.excerpt,
        body: d.body,
        category: d.category,
        tags: d.tags,
        imageUrl: d.image || d.imageUrl || "/images/news-politics.jpg",
        authorId: d.authorId,
        publishedAt: d.publishedAt ? new Date(d.publishedAt) : new Date(),
        readMinutes: d.readMinutes || Math.max(1, Math.ceil((d.excerpt?.length || 100) / 200)),
        isBreaking: d.isBreaking,
        isOriginal: d.isOriginal,
        views: d.views,
        status: d.status,
        slug,
      },
      include: { author: true },
    });
    res.json(mapArticle(article));
  } catch (error) {
    console.error("Error creating article");
    res.status(500).json({ error: "Failed to create article" });
  }
});

app.put("/api/admin/articles/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = articleSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid article data", details: parsed.error.errors });
    }

    const d = parsed.data;
    const slug =
      d.slug ||
      d.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const article = await prisma.article.update({
      where: { id },
      data: {
        title: d.title,
        subtitle: d.subtitle,
        excerpt: d.excerpt,
        body: d.body,
        category: d.category,
        tags: d.tags,
        imageUrl: d.image || d.imageUrl || "/images/news-politics.jpg",
        authorId: d.authorId,
        publishedAt: d.publishedAt ? new Date(d.publishedAt) : new Date(),
        readMinutes: d.readMinutes || Math.max(1, Math.ceil((d.excerpt?.length || 100) / 200)),
        isBreaking: d.isBreaking,
        isOriginal: d.isOriginal,
        views: d.views,
        status: d.status,
        slug,
      },
      include: { author: true },
    });
    res.json(mapArticle(article));
  } catch (error) {
    console.error("Error updating article");
    res.status(500).json({ error: "Failed to update article" });
  }
});

app.delete("/api/admin/articles/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.article.delete({ where: { id } });
    res.json({ ok: true });
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Article not found" });
    }
    console.error("Error deleting article");
    res.status(500).json({ error: "Failed to delete article" });
  }
});

// Admin Routes - Authors
app.get("/api/admin/authors", async (req, res) => {
  try {
    const authors = await prisma.author.findMany({
      include: { _count: { select: { articles: true } } },
      orderBy: { name: "asc" },
    });
    res.json(authors.map(mapAuthor));
  } catch (error) {
    console.error("Error fetching admin authors");
    res.status(500).json({ error: "Failed to fetch authors" });
  }
});

app.post("/api/admin/authors", async (req, res) => {
  try {
    const parsed = authorSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid author data", details: parsed.error.errors });
    }

    const data = parsed.data;
    const slug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const author = await prisma.author.create({
      data: { ...data, slug },
    });
    res.json(mapAuthor(author));
  } catch (error) {
    console.error("Error creating author");
    res.status(500).json({ error: "Failed to create author" });
  }
});

app.put("/api/admin/authors/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = authorSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid author data", details: parsed.error.errors });
    }

    const author = await prisma.author.update({
      where: { id },
      data: parsed.data,
    });
    res.json(mapAuthor(author));
  } catch (error) {
    console.error("Error updating author");
    res.status(500).json({ error: "Failed to update author" });
  }
});

app.delete("/api/admin/authors/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.author.delete({ where: { id } });
    res.json({ ok: true });
  } catch (error) {
    console.error("Error deleting author");
    res.status(500).json({ error: "Failed to delete author" });
  }
});

// Admin Routes - Podcasts
app.get("/api/admin/podcasts", async (req, res) => {
  try {
    const podcasts = await prisma.podcast.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(podcasts.map(mapPodcast));
  } catch (error) {
    console.error("Error fetching admin podcasts");
    res.status(500).json({ error: "Failed to fetch podcasts" });
  }
});

app.post("/api/admin/podcasts", async (req, res) => {
  try {
    const parsed = podcastSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid podcast data", details: parsed.error.errors });
    }

    const podcast = await prisma.podcast.create({ data: parsed.data });
    res.json(mapPodcast(podcast));
  } catch (error) {
    console.error("Error creating podcast");
    res.status(500).json({ error: "Failed to create podcast" });
  }
});

app.put("/api/admin/podcasts/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = podcastSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid podcast data", details: parsed.error.errors });
    }

    const podcast = await prisma.podcast.update({
      where: { id },
      data: parsed.data,
    });
    res.json(mapPodcast(podcast));
  } catch (error) {
    console.error("Error updating podcast");
    res.status(500).json({ error: "Failed to update podcast" });
  }
});

app.delete("/api/admin/podcasts/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.podcast.delete({ where: { id } });
    res.json({ ok: true });
  } catch (error) {
    console.error("Error deleting podcast");
    res.status(500).json({ error: "Failed to delete podcast" });
  }
});

// Admin Routes - Subscribers
app.get("/api/admin/subscribers", async (req, res) => {
  try {
    const subscribers = await prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(subscribers);
  } catch (error) {
    console.error("Error fetching subscribers");
    res.status(500).json({ error: "Failed to fetch subscribers" });
  }
});

// Admin Routes - Messages
app.get("/api/admin/messages", async (req, res) => {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages");
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// --- Fix #11: Image upload with magic byte verification ---
app.post("/api/admin/upload-image", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Verify file content matches declared MIME type
    if (!verifyFileMagicBytes(req.file.path, req.file.mimetype)) {
      fs.unlinkSync(req.file.path); // Remove the invalid file
      return res.status(400).json({ error: "File content does not match image type" });
    }

    const imagePath = `/images/${req.file.filename}`;

    res.json({
      ok: true,
      path: imagePath,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  } catch (error: any) {
    console.error("Error uploading image");
    res.status(500).json({ error: "Failed to upload image" });
  }
});

// Admin Routes - Breaking Headlines
app.get("/api/admin/breaking", async (req, res) => {
  try {
    const headlines = await prisma.breakingHeadline.findMany({
      orderBy: { sortOrder: "asc" },
    });
    res.json(headlines.map(mapBreakingHeadline));
  } catch (error) {
    console.error("Error fetching breaking headlines");
    res.status(500).json({ error: "Failed to fetch breaking headlines" });
  }
});

app.post("/api/admin/breaking", async (req, res) => {
  try {
    const parsed = breakingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid headline data", details: parsed.error.errors });
    }

    const headline = await prisma.breakingHeadline.create({ data: parsed.data });
    res.json(mapBreakingHeadline(headline));
  } catch (error) {
    console.error("Error creating breaking headline");
    res.status(500).json({ error: "Failed to create breaking headline" });
  }
});

app.put("/api/admin/breaking/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = breakingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid headline data", details: parsed.error.errors });
    }

    const headline = await prisma.breakingHeadline.update({
      where: { id },
      data: parsed.data,
    });
    res.json(mapBreakingHeadline(headline));
  } catch (error) {
    console.error("Error updating breaking headline");
    res.status(500).json({ error: "Failed to update breaking headline" });
  }
});

app.delete("/api/admin/breaking/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.breakingHeadline.delete({ where: { id } });
    res.json({ ok: true });
  } catch (error) {
    console.error("Error deleting breaking headline");
    res.status(500).json({ error: "Failed to delete breaking headline" });
  }
});

// Root route
app.get("/", (req, res) => {
  res.json({ message: "3S Digital API Server", version: "1.0.0" });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ error: "CORS policy violation" });
  }
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "File too large. Maximum size is 5MB" });
  }
  console.error("API Error");
  res.status(500).json({ error: "Internal server error" });
});

// Start server
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});

export default app;
