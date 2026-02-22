import test from 'node:test';
import assert from 'node:assert/strict';
import { slugify, canAccessProject, validateMediaUpload } from '../packages/shared/src/core.mjs';

test('slugify creates stable slugs', () => {
  assert.equal(slugify(' Atlas Rebrand 2025! '), 'atlas-rebrand-2025');
});

test('permissions allow only public+published for visitors', () => {
  assert.equal(canAccessProject(false, 'public', 'published'), true);
  assert.equal(canAccessProject(false, 'private', 'published'), false);
  assert.equal(canAccessProject(false, 'public', 'draft'), false);
  assert.equal(canAccessProject(true, 'private', 'draft'), true);
});

test('media validator blocks wrong mime/size', () => {
  assert.deepEqual(validateMediaUpload({ mime: 'application/pdf', sizeBytes: 100 }), { ok: false, reason: 'invalid_mime' });
  assert.deepEqual(validateMediaUpload({ mime: 'image/jpeg', sizeBytes: 11 * 1024 * 1024 }), { ok: false, reason: 'too_large' });
  assert.deepEqual(validateMediaUpload({ mime: 'image/webp', sizeBytes: 5000 }), { ok: true });
});
