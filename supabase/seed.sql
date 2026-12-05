-- ============================================================================
-- GEN Z FOR MK — OPTIONAL PLACEHOLDER SEED DATA FOR SUPABASE
-- Run AFTER 001_initial_schema.sql if you want editable template entries
-- pre-populated in your Supabase project. All rows set is_placeholder = true.
-- ============================================================================

insert into public.leadership_profiles (
  full_name, position_title, hierarchy_level, structure_unit, region, district, short_bio, show_contact, display_order, is_published, is_placeholder
)
select v.full_name, v.position_title, v.hierarchy_level, v.structure_unit, v.region, v.district, v.short_bio, v.show_contact, v.display_order, true, true
from (values
  ('[National Chairperson — Official Name Placeholder]', 'National Chairperson', 'national', 'National Executive Committee', 'National', 'Kampala', 'Editable official profile placeholder reserved for the appointed National Chairperson.', false, 1),
  ('[National General Secretary — Official Name Placeholder]', 'National General Secretary', 'national', 'National Secretariat', 'National', 'Kampala', 'Editable official profile placeholder reserved for the General Secretary.', true, 2),
  ('[Central Region Youth Coordinator — Placeholder]', 'Regional Coordinator — Central Uganda', 'regional', 'Regional Coordination Directorate', 'Central', 'Kampala / Wakiso', 'Editable placeholder for Central Region coordination.', false, 10),
  ('[Eastern Region Youth Coordinator — Placeholder]', 'Regional Coordinator — Eastern Uganda', 'regional', 'Regional Coordination Directorate', 'Eastern', 'Jinja / Mbale', 'Editable placeholder for Eastern Region coordination.', false, 11),
  ('[Northern Region Youth Coordinator — Placeholder]', 'Regional Coordinator — Northern Uganda', 'regional', 'Regional Coordination Directorate', 'Northern', 'Gulu / Lira', 'Editable placeholder for Northern Region coordination.', false, 12),
  ('[Western Region Youth Coordinator — Placeholder]', 'Regional Coordinator — Western Uganda', 'regional', 'Regional Coordination Directorate', 'Western', 'Mbarara / Fort Portal', 'Editable placeholder for Western Region coordination.', false, 13)
) as v(full_name, position_title, hierarchy_level, structure_unit, region, district, short_bio, show_contact, display_order)
where not exists (
  select 1 from public.leadership_profiles lp where lp.position_title = v.position_title
);

insert into public.news_articles (
  slug, headline, excerpt, content, category, author, featured_image_url, is_featured, is_published, is_placeholder
) values
  (
    'gen-z-for-mk-rallies-youth-across-the-country',
    'Gen Z for MK rallies youth across the country [Sample Placeholder]',
    'The Gen Z for MK movement continues to inspire young people nationwide through structured regional forums and community participation.',
    'Editable sample article demonstrating official news publishing from the Executive Portal. Replace with verified communications from the National Secretariat.',
    'News Article',
    'National Communications Desk [Placeholder]',
    '/images/news-rally.jpg',
    true,
    true,
    true
  ),
  (
    'regional-youth-leadership-coordination-framework-notice',
    'Notice on Regional Youth Leadership & Chapter Alignment [Sample Placeholder]',
    'Sample official announcement illustrating how secretariat circulars and accreditation notices are published.',
    'Editable sample official announcement. Replace with verified Secretariat directives via the Executive Portal.',
    'Official Announcement',
    'Office of the General Secretary [Placeholder]',
    '/images/news-symposium.jpg',
    false,
    true,
    true
  ),
  (
    'youth-skills-and-digital-innovation-roundtable-template',
    'Youth Skills, Enterprise & Digital Innovation Dialogue [Sample Placeholder]',
    'Sample organisational update showcasing collaborative workshops focused on youth entrepreneurship and digital literacy.',
    'Editable sample organisational update. Replace with verified programme reports via the Executive Portal.',
    'Organisational Update',
    'Programmes & Documentation Unit [Placeholder]',
    '/images/news-innovation.jpg',
    false,
    true,
    true
  )
on conflict (slug) do nothing;

insert into public.activities (
  slug, title, summary, description, activity_date, location, region, category, status, cover_image_url, gallery_urls, is_published, is_placeholder
) values
  (
    'regional-youth-mobilisation-and-chapter-orientation',
    'Regional Youth Mobilisation & Chapter Orientation [Sample Placeholder]',
    'Structured orientation workshops equipping regional and district youth coordinators with organisational tools.',
    'Editable activity placeholder. Administrators can update schedules, districts, and verified outcomes from the Executive Portal.',
    '2026-12-18',
    'Kampala & Regional Hubs [Venue Placeholder]',
    'National',
    'Youth Mobilisation',
    'Current Initiative',
    '/images/news-symposium.jpg',
    array['/images/news-symposium.jpg', '/images/about-unity.jpg'],
    true,
    true
  ),
  (
    'green-uganda-youth-community-stewardship-drive',
    'Community Environmental & Neighbourhood Stewardship Drive [Sample Placeholder]',
    'Youth-led tree planting and community outreach mobilising young volunteers across municipalities.',
    'Editable community engagement placeholder illustrating indigenous tree planting and neighbourhood service.',
    '2027-01-24',
    'Wakiso & Eastern Municipal Centres [Placeholder]',
    'Central',
    'Community Engagement',
    'Upcoming',
    '/images/activity-trees.jpg',
    array['/images/activity-trees.jpg'],
    true,
    true
  ),
  (
    'university-and-tertiary-campus-dialogue-series',
    'University & Tertiary Institutions Dialogue Series [Sample Placeholder]',
    'Interactive student forums engaging university guilds and vocational trainees on leadership and national development.',
    'Editable campus outreach placeholder. Replace with verified campus dialogue summaries via the Executive Portal.',
    '2026-11-02',
    'Participating University Campuses [Placeholder]',
    'National',
    'Campus Outreach',
    'Past Activity',
    '/images/activity-campus.jpg',
    array['/images/activity-campus.jpg'],
    true,
    true
  )
on conflict (slug) do nothing;

insert into public.events (
  slug, title, summary, description, event_date, venue, district, region, image_url, category, registration_open, capacity, is_published, is_placeholder
) values
  (
    'national-youth-mobilisation-summit',
    'National Youth Mobilisation Summit [Sample Placeholder]',
    'Flagship national gathering bringing together regional delegates and youth chapters.',
    'Editable event placeholder. Replace with verified schedule, capacity, and venue details via the Executive Portal.',
    '2027-05-10T09:00:00+03:00',
    'Kololo Independence Grounds [Sample Venue Placeholder]',
    'Kampala',
    'Central',
    '/images/event-summit.jpg',
    'National Summit',
    true,
    2500,
    true,
    true
  ),
  (
    'regional-coordinators-leadership-workshop',
    'Regional Coordinators & Chapter Leadership Workshop [Sample Placeholder]',
    'Capacity-building symposium on organisational governance and community outreach.',
    'Editable event placeholder for regional and district leadership workshops.',
    '2027-01-18T09:30:00+03:00',
    'Kampala Conference Hall [Venue Placeholder]',
    'Kampala',
    'Central',
    '/images/news-symposium.jpg',
    'Leadership Seminar',
    true,
    400,
    true,
    true
  )
on conflict (slug) do nothing;

insert into public.reports (
  title, description, category, file_url, file_size_label, published_date, is_public, is_placeholder
)
select v.title, v.description, v.category, v.file_url, v.file_size_label, v.published_date::date, true, true
from (values
  ('Quarterly Youth Mobilisation Framework Report [Template Placeholder]', 'Sample PDF report template demonstrating regional coordination reporting and browser PDF preview.', 'Activity Reports', '/sample-docs/sample-quarterly-mobilisation-report.pdf', 'PDF • Sample Template', '2026-11-15'),
  ('Annual Organisational Structure & Review Template [Placeholder]', 'Structured annual review template reserved for verified yearly operational highlights.', 'Annual Reports', '/sample-docs/sample-annual-organisational-review.pdf', 'PDF • Sample Template', '2026-10-30')
) as v(title, description, category, file_url, file_size_label, published_date)
where not exists (
  select 1 from public.reports r where r.title = v.title
);

insert into public.documents (
  title, description, category, file_url, file_size_label, version_label, published_date, is_public, is_placeholder
)
select v.title, v.description, v.category, v.file_url, v.file_size_label, v.version_label, v.published_date::date, true, true
from (values
  ('Chapter Coordination & Conduct Guidelines [Sample Placeholder]', 'Editable framework template covering standard operating procedures for chapters.', 'Organisational Guidelines', '/sample-docs/sample-chapter-coordination-guidelines.pdf', 'PDF • Template v1.0', 'Template v1.0', '2026-11-01'),
  ('National Youth Assembly Resolution Template [Sample Placeholder]', 'Placeholder format for publishing adopted resolutions authorised for public access.', 'Resolutions', '/sample-docs/sample-youth-assembly-resolution.pdf', 'PDF • Template v1.0', 'Template v1.0', '2026-10-25'),
  ('Data Protection & Membership Privacy Policy [Sample Placeholder]', 'Outlines privacy-conscious collection and non-publication of member registration records.', 'Policies', '/sample-docs/sample-membership-privacy-policy.pdf', 'PDF • Template v1.0', 'Template v1.0', '2026-10-20')
) as v(title, description, category, file_url, file_size_label, version_label, published_date)
where not exists (
  select 1 from public.documents d where d.title = v.title
);
