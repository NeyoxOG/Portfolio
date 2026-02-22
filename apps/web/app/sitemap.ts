import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://example.com/', priority: 1 },
    { url: 'https://example.com/projects', priority: 0.9 },
    { url: 'https://example.com/projects/atlas-rebrand', priority: 0.8 }
  ];
}
