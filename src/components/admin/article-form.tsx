import { useMemo, useState, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, Upload, X, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES, type AdminArticle, type Category } from "@/lib/types";
import { adminCreateArticle, adminUpdateArticle, adminUploadImage } from "@/fns/admin";

type AuthorOption = { id: string; name: string; slug: string };

type FormState = {
  title: string;
  subtitle: string;
  excerpt: string;
  bodyText: string;
  category: string;
  tags: string;
  imageUrl: string;
  authorId: string;
  publishedAt: string;
  readMinutes: number;
  isBreaking: boolean;
  isOriginal: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  slug: string;
};

function toFormState(article?: AdminArticle | null): FormState {
  if (!article) {
    return {
      title: "",
      subtitle: "",
      excerpt: "",
      bodyText: "",
      category: "Politics",
      tags: "",
      imageUrl: "/images/news-politics.jpg",
      authorId: "",
      publishedAt: new Date().toISOString().slice(0, 16),
      readMinutes: 5,
      isBreaking: false,
      isOriginal: false,
      status: "DRAFT",
      slug: "",
    };
  }
  return {
    title: article.title,
    subtitle: article.subtitle,
    excerpt: article.excerpt,
    bodyText: article.body.join("\n\n"),
    category: article.category,
    tags: article.tags.join(", "),
    imageUrl: article.image,
    authorId: article.authorId,
    publishedAt: article.publishedAt.slice(0, 16),
    readMinutes: article.readMinutes,
    isBreaking: article.isBreaking ?? false,
    isOriginal: article.isOriginal ?? false,
    status: article.status,
    slug: article.slug,
  };
}

export function ArticleForm({
  article,
  authors,
}: {
  article?: AdminArticle | null;
  authors: AuthorOption[];
}) {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(() => toFormState(article));
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");

  const slugPreview = useMemo(() => {
    if (form.slug.trim()) return form.slug.trim();
    return form.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 80);
  }, [form.slug, form.title]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleImageUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be less than 5MB');
      return;
    }

    setUploadingImage(true);
    setError("");
    try {
      const result = await adminUploadImage(file);
      set("imageUrl", result.path);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleImageUpload(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const selectedAuthor = authors.find((a) => a.id === form.authorId);
      const payload = {
        title: form.title,
        subtitle: form.subtitle,
        excerpt: form.excerpt,
        body: form.bodyText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
        category: form.category as Category,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        image: form.imageUrl,
        authorId: form.authorId,
        authorName: selectedAuthor?.name ?? "",
        authorSlug: selectedAuthor?.slug ?? "",
        authorInitials: selectedAuthor?.name
          ? selectedAuthor.name.split(" ").map((n) => n[0]).join("").toUpperCase()
          : "",
        publishedAt: new Date(form.publishedAt).toISOString(),
        readMinutes: form.readMinutes,
        views: article?.views ?? 0,
        isBreaking: form.isBreaking,
        isOriginal: form.isOriginal,
        status: form.status,
        slug: form.slug || "",
      };

      if (article?.id) {
        await adminUpdateArticle({ ...payload, id: article.id });
      } else {
        await adminCreateArticle(payload);
      }
      await navigate({ to: "/admin/articles" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save article");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-6">
      {error && <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" required value={form.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="subtitle">Subtitle</Label>
          <Input id="subtitle" value={form.subtitle} onChange={(e) => set("subtitle", e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="excerpt">Excerpt</Label>
          <Textarea id="excerpt" required rows={2} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="body">Body (paragraphs separated by blank line)</Label>
          <Textarea id="body" required rows={10} value={form.bodyText} onChange={(e) => set("bodyText", e.target.value)} />
          <p className="text-xs text-muted-foreground">Separate paragraphs with a blank line. Keep content scannable with short paragraphs and subheadings.</p>
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={form.category} onValueChange={(v) => set("category", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Author</Label>
          <Select value={form.authorId} onValueChange={(v) => set("authorId", v)}>
            <SelectTrigger><SelectValue placeholder="Select author" /></SelectTrigger>
            <SelectContent>
              {authors.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Article Image</Label>
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            {form.imageUrl && form.imageUrl !== "/images/news-politics.jpg" ? (
              <div className="relative">
                <img src={form.imageUrl} alt="Preview" className="max-h-48 mx-auto rounded-lg object-cover" />
                <Button
                  type="button"
                  size="icon"
                  variant="destructive"
                  className="absolute top-2 right-2 size-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    set("imageUrl", "/images/news-politics.jpg");
                  }}
                >
                  <X className="size-3" />
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-4">
                <div className="rounded-full bg-muted p-4">
                  <ImageIcon className="size-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">Click to upload or drag and drop</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF, WebP (max 5MB)</p>
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageUpload(file);
              }}
            />
          </div>
          {uploadingImage && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Uploading image...
            </div>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="imageUrl">Or enter image URL</Label>
          <Input
            id="imageUrl"
            required
            value={form.imageUrl}
            onChange={(e) => set("imageUrl", e.target.value)}
            placeholder="/images/news-politics.jpg"
            pattern="^(https?://.+|/images/.+)$"
            title="Enter a valid URL starting with http:// or https://, or a local path starting with /images/"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug (optional)</Label>
          <Input id="slug" value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="auto-generated from title" />
          <p className="text-xs text-muted-foreground">Preview: <span className="font-medium">/{slugPreview}</span></p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input id="tags" value={form.tags} onChange={(e) => set("tags", e.target.value)} />
          <p className="text-xs text-muted-foreground">Use 3–5 short tags for article discovery, e.g. politics, economy, exclusive.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="publishedAt">Published at</Label>
          <Input id="publishedAt" type="datetime-local" required value={form.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="readMinutes">Read minutes</Label>
          <Input id="readMinutes" type="number" min={1} value={form.readMinutes} onChange={(e) => set("readMinutes", Number(e.target.value))} />
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={form.status} onValueChange={(v) => set("status", v as FormState["status"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="DRAFT">Draft</SelectItem>
              <SelectItem value="PUBLISHED">Published</SelectItem>
              <SelectItem value="ARCHIVED">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-6 pt-6">
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={form.isBreaking} onCheckedChange={(v) => set("isBreaking", v)} /> Breaking
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={form.isOriginal} onCheckedChange={(v) => set("isOriginal", v)} /> 3S Original
          </label>
        </div>
      </div>

      {form.imageUrl && (
        <img src={form.imageUrl} alt="Preview" className="aspect-video w-full max-w-md rounded-lg object-cover" />
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving} className="bg-gradient-cyan text-primary-foreground">
          {saving && <Loader2 className="size-4 animate-spin" />}
          {article ? "Update article" : "Create article"}
        </Button>
        <Button type="button" variant="outline" onClick={() => navigate({ to: "/admin/articles" })}>Cancel</Button>
      </div>
    </form>
  );
}
