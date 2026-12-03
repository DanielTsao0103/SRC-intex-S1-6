-- The owner imports private permission records separately. Report dates are not signature dates.
-- These rows describe website use only. Never manufacture a personal grant.
CREATE TABLE website_photo_source (
  image_key text PRIMARY KEY,
  sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  git_commit text NOT NULL CHECK (git_commit ~ '^[0-9a-f]{40}$'),
  imported_by text NOT NULL,
  source_name text NOT NULL,
  rights_basis text NOT NULL CHECK (rights_basis IN ('pending', 'founder_approved', 'licensed')),
  reported_by text,
  reported_on date,
  photographer text,
  license_name text,
  source_url text,
  withdrawn_at timestamptz,
  CHECK (CASE WHEN rights_basis='founder_approved' THEN reported_by IS NOT NULL AND reported_on IS NOT NULL
    WHEN rights_basis='licensed' THEN photographer IS NOT NULL AND license_name IS NOT NULL AND source_url IS NOT NULL
    ELSE reported_by IS NULL AND reported_on IS NULL END)
);

INSERT INTO website_photo_source
  (image_key, sha256, git_commit, imported_by, source_name, rights_basis, reported_by, reported_on,
   photographer, license_name, source_url) VALUES
  ('beach-gathering', 'd395ee5935b4c7dee8f0113976a47ee4025f8f96df14bd0b6c391066ed91eef3',
   'a27cc49752687838055aad2ba97178f69b683ba5', 'Ivy', 'SR&C materials ZIP',
   'pending', NULL, NULL, NULL, NULL, NULL),
  ('business-class', '1479fb37b2bdfcf7fffb07fef6b78909bf753ef46a7054ea0b89dfbab093f95b',
   'a27cc49752687838055aad2ba97178f69b683ba5', 'Ivy', 'SR&C materials ZIP',
   'pending', NULL, NULL, NULL, NULL, NULL),
  ('classroom-visit', 'a24ce93c1905db373f8c63ec1738111cc15c7e83e5220c423536920c877a9886',
   'a27cc49752687838055aad2ba97178f69b683ba5', 'Ivy', 'SR&C materials ZIP',
   'pending', NULL, NULL, NULL, NULL, NULL),
  ('education-kids', '6079863006bcbd6b6dc0ac9929fd8047ca1ee705578bd167f20cada47ba6e7cf',
   '3032a6293ce3faeeb9b65be260d81d83b32dc991', 'Ivy', 'SR&C via Ivy',
   'pending', NULL, NULL, NULL, NULL, NULL),
  ('field-officers', 'c966790a41cdd090c0a51998c95dd3103fa54e91ae19c083b836d990742aa406',
   '3032a6293ce3faeeb9b65be260d81d83b32dc991', 'Ivy', 'SR&C via Ivy',
   'pending', NULL, NULL, NULL, NULL, NULL),
  ('founders', '55dbc3a37a791e0458ce85395f6b44e4501079a50ff99633522bada29212c6ae',
   'e3676ccf49be477eba500a8b1d663abdd21ef147', 'Ivy', 'SR&C via Ivy',
   'pending', NULL, NULL, NULL, NULL, NULL),
  ('group-house', '4e1e81eded36f580fac56fc9b6172561955827bbf6a2e603109409bb143dd343',
   '3032a6293ce3faeeb9b65be260d81d83b32dc991', 'Ivy', 'SR&C via Ivy',
   'pending', NULL, NULL, NULL, NULL, NULL),
  ('island-coast', '569bdf65cad8d58a56c64ac35850240ab721613b64229a46fab80bbeca8ba093',
   '51c33020288d076077786d287e8b812a62f4a01f', 'Daniel Tsao', 'Wikimedia Commons',
   'licensed', NULL, NULL, 'Yvonne Green / DFAT', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Uepi,_Western_Province,_Solomon_Islands,_2012.jpg'),
  ('office-team', '62930a2dc53f35ea90cd47651ce487fbf25430f92250baa7f9e1d6d0cf6cea43',
   'a27cc49752687838055aad2ba97178f69b683ba5', 'Ivy', 'SR&C materials ZIP',
   'pending', NULL, NULL, NULL, NULL, NULL),
  ('palm-island', 'f19126aa1652adc01faa8972f136530b560eb1ef333f2de927c29faedb149554',
   '51c33020288d076077786d287e8b812a62f4a01f', 'Daniel Tsao', 'Wikimedia Commons',
   'licensed', NULL, NULL, 'Xplore Dive', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Palm_Tree_at_Marovo_Lagoon_(16_August_2008).jpg'),
  ('school-group', 'cdd89c6dec4ce0f0a54f9986b9bfbc7bbf5ea0be4bf9871d39b9affc93c53786',
   'a27cc49752687838055aad2ba97178f69b683ba5', 'Ivy', 'SR&C materials ZIP',
   'pending', NULL, NULL, NULL, NULL, NULL),
  ('shoreline', '7a6f9539e39e8004a4fe7ddec5dc586961a35423d443372ec9701a00e41cb715',
   '51c33020288d076077786d287e8b812a62f4a01f', 'Daniel Tsao', 'Wikimedia Commons',
   'licensed', NULL, NULL, 'Alex DeCiccio', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Solomon_Shoreline.jpg'),
  ('volunteer-hero', '3b2c3ac9acd0f30d7223fb9c51da31a9fa75249def6b1e8acc6f32e7f615a700',
   'a27cc49752687838055aad2ba97178f69b683ba5', 'Ivy', 'SR&C materials ZIP',
   'pending', NULL, NULL, NULL, NULL, NULL),
  ('water-tank-workers', '8e6306998ebbef4675b36bd66635702d7f6e9c67efcf297fdbd03ca2f36e9dbc',
   '3032a6293ce3faeeb9b65be260d81d83b32dc991', 'Ivy', 'SR&C via Ivy',
   'pending', NULL, NULL, NULL, NULL, NULL);

-- Exercise entries are deliberately outside consent, media_consent and the publication library.
CREATE TABLE website_photo_practice (
  image_key text PRIMARY KEY REFERENCES website_photo_source,
  practice_ref text UNIQUE NOT NULL CHECK (practice_ref LIKE 'DEMO-%'),
  simulated_status text NOT NULL CHECK (simulated_status='simulated_approval')
);
INSERT INTO website_photo_practice (image_key, practice_ref, simulated_status)
SELECT image_key, 'DEMO-' || image_key, 'simulated_approval'
FROM website_photo_source WHERE rights_basis='licensed';

-- The image revision is the source of truth for both legacy and future uploads.
-- Filter the private namespace before parsing JSON because ordinary page bodies can be prose.
CREATE VIEW website_photo_register AS
WITH uploads AS MATERIALIZED (
  SELECT p.slug, p.archived_at, r.title::jsonb AS metadata, (r.body::jsonb - 'encoded') AS proof,
         r.created_at, person.full_name AS recorded_by
    FROM content_page p JOIN content_revision r USING (content_page_id)
    JOIN account a ON a.account_id=r.author_account_id JOIN person USING (person_id)
   WHERE p.editor_key IS NULL AND r.version_no=1 AND p.slug ~ '^@editor-image/upload-[0-9a-f]{32}$'
)
SELECT s.image_key, s.image_key || '.webp' AS name, s.source_name, s.imported_by, s.git_commit, s.sha256,
       s.photographer AS credit, s.license_name, s.source_url, s.reported_by, s.reported_on,
       s.rights_basis, coalesce(s.withdrawn_at, l.withdrawn_at) AS withdrawn_at,
       NULL::timestamptz AS uploaded_at, NULL::text AS permission_ref, NULL::text AS location
  FROM website_photo_source s LEFT JOIN editor_library_image l USING (image_key)
UNION ALL
SELECT metadata->>'id', metadata->>'name', 'Staff upload', recorded_by, NULL,
       proof->>'sha256', metadata->>'credit', NULL, NULL, NULL, NULL,
       CASE WHEN proof @> '{"approved":true,"noPeople":true}' THEN 'staff_attested' ELSE 'pending' END,
       archived_at, created_at, proof->>'permissionRef', metadata->>'place'
  FROM uploads WHERE metadata->>'kind'='photo' AND slug='@editor-image/' || (metadata->>'id');
