export const SITE_URL = import.meta.env.VITE_SITE_URL || "https://www.3sdigital.com";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/hero-stream.jpg`;

export function absoluteUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function getSeoHead(options: {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: string;
  noIndex?: boolean;
}) {
  const { title, description, path = "/", image = DEFAULT_OG_IMAGE, type = "website", noIndex = false } = options;
  const url = absoluteUrl(path);
  const imageUrl = image.startsWith("http") ? image : absoluteUrl(image);

  const meta: Array<{ name?: string; property?: string; title?: string; content?: string }> = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { property: "og:url", content: url },
    { property: "og:image", content: imageUrl },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: imageUrl },
  ];

  if (noIndex) {
    return {
      meta: [...meta, { name: "robots", content: "noindex" }],
      links: [{ rel: "canonical", href: url }],
    };
  }

  return {
    meta,
    links: [{ rel: "canonical", href: url }],
  };
}
