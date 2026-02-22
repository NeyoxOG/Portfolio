INSERT OR REPLACE INTO settings (key, value_json) VALUES
('branding', '{"accent":"#5b7cfa","bg":"#0f1222","text":"#f4f7ff","font":"inter"}'),
('layout', '{"gridColumns":3,"roundness":"lg","spacing":"comfortable"}'),
('home_content', '{"headline":"Collin Studio","subline":"Visual stories with precision.","contactEmail":"hello@collin.design","socialLinks":[{"label":"Instagram","url":"https://instagram.com"}]}');

INSERT INTO media (filename, r2_key_original, r2_key_thumb, r2_key_medium, size_bytes, mime, tags_json, collection)
VALUES
('poster-1.jpg','media/original/poster-1.jpg','media/thumb/poster-1.jpg','media/medium/poster-1.jpg',120000,'image/jpeg','["poster","branding"]','Campaigns'),
('poster-2.jpg','media/original/poster-2.jpg','media/thumb/poster-2.jpg','media/medium/poster-2.jpg',132000,'image/jpeg','["poster"]','Campaigns'),
('ui-kit.png','media/original/ui-kit.png','media/thumb/ui-kit.png','media/medium/ui-kit.png',98000,'image/png','["ui","web"]','Digital'),
('booklet.jpg','media/original/booklet.jpg','media/thumb/booklet.jpg','media/medium/booklet.jpg',111000,'image/jpeg','["print"]','Editorial'),
('logo-grid.webp','media/original/logo-grid.webp','media/thumb/logo-grid.webp','media/medium/logo-grid.webp',87000,'image/webp','["identity"]','Branding'),
('cover-case.jpg','media/original/cover-case.jpg','media/thumb/cover-case.jpg','media/medium/cover-case.jpg',141000,'image/jpeg','["hero"]','Featured');

INSERT INTO projects (title, subtitle, slug, description, status, visibility, year, client, role, tools_json, tags_json, cover_media_id, seo_json, published_at)
VALUES
('Atlas Rebrand','Brand system for a modern architecture studio','atlas-rebrand','## Scope\nIdentity refresh and rollout guidelines.','published','public',2025,'Atlas','Art Direction','["Figma","Illustrator"]','["branding","identity"]',6,'{"metaTitle":"Atlas Rebrand","metaDescription":"Case study for Atlas identity","ogImage":6}',CURRENT_TIMESTAMP),
('Pulse Event Campaign','Cross-channel visual campaign for a music event','pulse-event-campaign','Landing page visuals, social assets, and print collateral.','published','public',2024,'Pulse Festival','Lead Designer','["Photoshop","After Effects"]','["campaign","event"]',1,'{"metaTitle":"Pulse Campaign","metaDescription":"Visual campaign case study","ogImage":1}',CURRENT_TIMESTAMP),
('Nori Packaging','Concept packaging for premium tea products','nori-packaging','Packaging concepts with tactile print finishes.','draft','private',2026,'Nori','Packaging Design','["Illustrator"]','["packaging","print"]',4,'{"metaTitle":"Nori Packaging","metaDescription":"Draft packaging case","ogImage":4}',NULL);

INSERT INTO project_media (project_id, media_id, sort_order) VALUES
(1,6,0),(1,5,1),(2,1,0),(2,2,1),(3,4,0),(3,3,1);
