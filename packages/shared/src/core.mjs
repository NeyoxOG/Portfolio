export function slugify(input) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function canAccessProject(isAdmin, visibility, status) {
  if (isAdmin) return true;
  return visibility === 'public' && status === 'published';
}

export function validateMediaUpload(file) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowed.includes(file.mime)) return { ok: false, reason: 'invalid_mime' };
  if (file.sizeBytes > 10 * 1024 * 1024) return { ok: false, reason: 'too_large' };
  return { ok: true };
}
