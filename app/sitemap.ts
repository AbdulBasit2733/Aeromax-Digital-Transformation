import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site-config";
import { store } from "@/lib/store";

function resolveImageUrl(pathOrUrl: string | undefined): string | undefined {
  if (!pathOrUrl) return undefined;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  return `${SITE_CONFIG.url}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";

  const [services, products] = await Promise.all([
    store.getServices(),
    store.getProducts(),
  ]);

  const publishedServices = services.filter((s) => s.published);
  const publishedProducts = products.filter((p) => p.published);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_CONFIG.url,
      changeFrequency: "weekly",
      priority: 1.0,
      images: [`${SITE_CONFIG.url}/aeromax-hero.png`],
    },
    {
      url: `${SITE_CONFIG.url}/products`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = publishedServices.map(
    (service) => ({
      url: `${SITE_CONFIG.url}/services/${service.slug}`,
      changeFrequency: "monthly",
      priority: 0.85,
      ...(service.image
        ? { images: [resolveImageUrl(service.image)!] }
        : {}),
    })
  );

  const productRoutes: MetadataRoute.Sitemap = publishedProducts.map(
    (product) => {
      const imageList =
        product.images && product.images.length > 0
          ? product.images
              .map((img) => resolveImageUrl(img.url))
              .filter((u): u is string => Boolean(u))
          : resolveImageUrl(product.image)
          ? [resolveImageUrl(product.image)!]
          : undefined;

      return {
        url: `${SITE_CONFIG.url}/products/${product.slug}`,
        changeFrequency: "monthly",
        priority: 0.8,
        ...(imageList && imageList.length > 0 ? { images: imageList } : {}),
      };
    }
  );

  return [...staticRoutes, ...serviceRoutes, ...productRoutes];
}
