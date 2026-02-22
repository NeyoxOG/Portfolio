import { z } from 'zod';

interface Env {
  DB: D1Database;
  MEDIA_BUCKET: R2Bucket;
  ADMIN_EMAIL: string;
  ADMIN_PASSWORD_HASH: string;
  SESSION_SECRET: string;
  ALLOWED_ORIGIN?: string;
}

type ApiError = { code: string; message: string; details?: unknown };

const LoginSchema = z.object({ email: z.string().email(), passwordHash: z.string().min(20) });
const ProjectSchema = z.object({
  title: z.string().min(2),
  subtitle: z.string().optional(),
  slug: z.string().min(2),
  description: z.string().optional(),
  status: z.enum(['draft', 'published']),
  visibility: z.enum(['public', 'private']),
  year: z.number().int().optional(),
  client: z.string().optional(),
  role: z.string().optional(),
  tools: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  coverMediaId: z.number().int().optional(),
  seo: z.record(z.any()).default({})
});

function json(data: unknown, status = 200, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers }
  });
}

function fail(error: ApiError, status = 400) {
  return json(error, status);
}

async function requireAdmin(req: Request): Promise<boolean> {
  return (req.headers.get('cookie') || '').includes('session=admin');
}

async function audit(env: Env, action: string, entityType?: string, entityId?: number, details?: unknown) {
  await env.DB.prepare(
    'INSERT INTO audit_log (action, entity_type, entity_id, details_json) VALUES (?, ?, ?, ?)'
  ).bind(action, entityType || null, entityId || null, details ? JSON.stringify(details) : null).run();
}

async function rateLimited(env: Env, ip: string) {
  const row = await env.DB.prepare('SELECT attempt_count FROM login_attempts WHERE ip = ?').bind(ip).first<{ attempt_count: number }>();
  return (row?.attempt_count || 0) >= 10;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const origin = req.headers.get('origin') || '';
    const allowOrigin = env.ALLOWED_ORIGIN || origin;
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': allowOrigin,
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Allow-Headers': 'content-type,x-csrf-token',
          'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
        }
      });
    }

    const url = new URL(req.url);
    const headers = {
      'Access-Control-Allow-Origin': allowOrigin,
      'Access-Control-Allow-Credentials': 'true'
    };

    try {
      if (url.pathname === '/api/auth/login' && req.method === 'POST') {
        const ip = req.headers.get('cf-connecting-ip') || 'unknown';
        if (await rateLimited(env, ip)) return fail({ code: 'rate_limited', message: 'Too many attempts' }, 429);

        const parsed = LoginSchema.safeParse(await req.json());
        if (!parsed.success) return fail({ code: 'invalid_body', message: 'Invalid login payload', details: parsed.error.flatten() }, 422);

        const { email, passwordHash } = parsed.data;
        const ok = email === env.ADMIN_EMAIL && passwordHash === env.ADMIN_PASSWORD_HASH;
        await env.DB.prepare(
          `INSERT INTO login_attempts(ip, attempt_count, last_attempt_at)
           VALUES(?, ?, CURRENT_TIMESTAMP)
           ON CONFLICT(ip) DO UPDATE SET attempt_count = CASE WHEN ? THEN 0 ELSE login_attempts.attempt_count + 1 END, last_attempt_at = CURRENT_TIMESTAMP`
        ).bind(ip, ok ? 0 : 1, ok ? 1 : 0).run();

        if (!ok) return fail({ code: 'invalid_credentials', message: 'Invalid credentials' }, 401);
        await audit(env, 'login_success', 'admin_user', 1);
        return json({ ok: true }, 200, {
          ...headers,
          'Set-Cookie': 'session=admin; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400',
          'x-csrf-token': crypto.randomUUID()
        });
      }

      if (url.pathname === '/api/auth/logout' && req.method === 'POST') {
        return json({ ok: true }, 200, {
          ...headers,
          'Set-Cookie': 'session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'
        });
      }

      if (url.pathname === '/api/auth/me') {
        return json({ authenticated: await requireAdmin(req), email: env.ADMIN_EMAIL }, 200, headers);
      }

      if (!(await requireAdmin(req)) && url.pathname.startsWith('/api/admin')) {
        return fail({ code: 'unauthorized', message: 'Authentication required' }, 401);
      }

      if (url.pathname === '/api/admin/dashboard' && req.method === 'GET') {
        const projects = await env.DB.prepare('SELECT COUNT(*) as count, SUM(status = "draft") as drafts, SUM(status = "published") as published FROM projects').first<any>();
        const media = await env.DB.prepare('SELECT COUNT(*) as count, COALESCE(SUM(size_bytes),0) as bytes FROM media').first<any>();
        const auditRows = await env.DB.prepare('SELECT action, entity_type, entity_id, created_at FROM audit_log ORDER BY created_at DESC LIMIT 10').all<any>();
        return json({ projects, media, latestChanges: auditRows.results }, 200, headers);
      }

      if (url.pathname === '/api/projects' && req.method === 'GET') {
        const rows = await env.DB.prepare('SELECT * FROM projects ORDER BY updated_at DESC').all<any>();
        return json({ items: rows.results }, 200, headers);
      }

      if (url.pathname === '/api/projects' && req.method === 'POST') {
        const parsed = ProjectSchema.safeParse(await req.json());
        if (!parsed.success) return fail({ code: 'invalid_body', message: 'Invalid project', details: parsed.error.flatten() }, 422);
        const p = parsed.data;
        const result = await env.DB.prepare(`INSERT INTO projects (title, subtitle, slug, description, status, visibility, year, client, role, tools_json, tags_json, cover_media_id, seo_json, published_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
          .bind(p.title, p.subtitle || null, p.slug, p.description || null, p.status, p.visibility, p.year || null, p.client || null, p.role || null, JSON.stringify(p.tools), JSON.stringify(p.tags), p.coverMediaId || null, JSON.stringify(p.seo), p.status === 'published' ? new Date().toISOString() : null).run();
        await audit(env, 'project_created', 'project', Number(result.meta.last_row_id), p);
        return json({ id: result.meta.last_row_id }, 201, headers);
      }

      if (url.pathname.match(/^\/api\/projects\/\d+\/duplicate$/) && req.method === 'POST') {
        const id = Number(url.pathname.split('/')[3]);
        const source = await env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first<any>();
        if (!source) return fail({ code: 'not_found', message: 'Project not found' }, 404);
        const slug = `${source.slug}-copy-${Date.now()}`;
        const result = await env.DB.prepare(`INSERT INTO projects (title, subtitle, slug, description, status, visibility, year, client, role, tools_json, tags_json, cover_media_id, seo_json)
        VALUES (?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?)`)
          .bind(`${source.title} (Copy)`, source.subtitle, slug, source.description, source.visibility, source.year, source.client, source.role, source.tools_json, source.tags_json, source.cover_media_id, source.seo_json).run();
        await audit(env, 'project_duplicated', 'project', Number(result.meta.last_row_id), { sourceId: id });
        return json({ id: result.meta.last_row_id, slug }, 201, headers);
      }

      if (url.pathname === '/api/media' && req.method === 'GET') {
        const q = url.searchParams.get('q') || '';
        const rows = await env.DB.prepare('SELECT * FROM media WHERE filename LIKE ? OR tags_json LIKE ? ORDER BY created_at DESC')
          .bind(`%${q}%`, `%${q}%`).all<any>();
        return json({ items: rows.results }, 200, headers);
      }

      if (url.pathname === '/api/media' && req.method === 'POST') {
        const payload = await req.json() as any;
        const result = await env.DB.prepare(`INSERT INTO media (filename, r2_key_original, r2_key_thumb, r2_key_medium, size_bytes, mime, tags_json, collection)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
          .bind(payload.filename, payload.originalKey, payload.thumbKey, payload.mediumKey, payload.sizeBytes, payload.mime, JSON.stringify(payload.tags || []), payload.collection || null).run();
        await audit(env, 'media_added', 'media', Number(result.meta.last_row_id));
        return json({ id: result.meta.last_row_id }, 201, headers);
      }

      if (url.pathname.match(/^\/api\/media\/\d+$/) && req.method === 'DELETE') {
        const id = Number(url.pathname.split('/').pop());
        const ref = await env.DB.prepare('SELECT COUNT(*) AS count FROM project_media WHERE media_id = ?').bind(id).first<any>();
        if ((ref?.count || 0) > 0) return fail({ code: 'in_use', message: 'Media is referenced by projects', details: ref }, 409);
        await env.DB.prepare('DELETE FROM media WHERE id = ?').bind(id).run();
        await audit(env, 'media_deleted', 'media', id);
        return json({ ok: true }, 200, headers);
      }

      if (url.pathname === '/api/settings' && req.method === 'GET') {
        const rows = await env.DB.prepare('SELECT key, value_json, updated_at FROM settings').all<any>();
        const settings = Object.fromEntries(rows.results.map((r: any) => [r.key, JSON.parse(r.value_json)]));
        return json({ settings }, 200, headers);
      }

      if (url.pathname === '/api/settings' && req.method === 'POST') {
        const payload = await req.json() as Record<string, unknown>;
        for (const [key, value] of Object.entries(payload)) {
          await env.DB.prepare(`INSERT INTO settings (key, value_json, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = CURRENT_TIMESTAMP`)
            .bind(key, JSON.stringify(value)).run();
        }
        await audit(env, 'settings_updated', 'settings', 1, payload);
        return json({ ok: true }, 200, headers);
      }

      if (url.pathname === '/api/settings/export' && req.method === 'GET') {
        const [projects, projectMedia, settings] = await Promise.all([
          env.DB.prepare('SELECT * FROM projects').all<any>(),
          env.DB.prepare('SELECT * FROM project_media').all<any>(),
          env.DB.prepare('SELECT * FROM settings').all<any>()
        ]);
        return json({ projects: projects.results, projectMedia: projectMedia.results, settings: settings.results }, 200, headers);
      }

      return fail({ code: 'not_found', message: 'Endpoint not found' }, 404);
    } catch (error) {
      return fail({ code: 'server_error', message: 'Unexpected error', details: String(error) }, 500);
    }
  }
};
