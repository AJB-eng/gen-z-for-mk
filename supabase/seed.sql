-- ============================================================================
-- GEN Z FOR MK — OPTIONAL PLACEHOLDER SEED DATA FOR SUPABASE
-- Run AFTER 001_initial_schema.sql if you want editable template entries
-- pre-populated in your Supabase project. All rows set is_placeholder = true.
-- ============================================================================

insert into public.leadership_profiles (
  full_name, position_title, hierarchy_level, structure_unit, region, district, short_bio, show_contact, display_order, is_published, is_placeholder
) values
  ('[National Chairperson — Official Name Placeholder]', 'National Chairperson', 'national', 'National Executive Committee', 'National', 'Kampala', 'Editable official profile placeholder reserved for the appointed National Chairperson.', false, 1, true, true),
  ('[National General Secretary — Official Name Placeholder]', 'National General Secretary', 'national', 'National Secretariat', 'National', 'Kampala', 'Editable official profile placeholder reserved for the General Secretary.', false, 2, true, true),
  ('[Central Region Youth Coordinator — Placeholder]', 'Regional Coordinator — Central Uganda', 'regional', 'Regional Coordination Directorate', 'Central', 'Kampala / Wakiso', 'Editable placeholder for Central Region coordination.', false, 10, true, true),
  ('[Eastern Region Youth Coordinator — Placeholder]', 'Regional Coordinator — Eastern Uganda', 'regional', 'Regional Coordination Directorate', 'Eastern', 'Jinja / Mbale', 'Editable placeholder for Eastern Region coordination.', false, 11, true, true),
  ('[Northern Region Youth Coordinator — Placeholder]', 'Regional Coordinator — Northern Uganda', 'regional', 'Regional Coordination Directorate', 'Northern', 'Gulu / Lira', 'Editable placeholder for Northern Region coordination.', false, 12, true, true),
  ('[Western Region Youth Coordinator — Placeholder]', 'Regional Coordinator — Western Uganda', 'regional', 'Regional Coordination Directorate', 'Western', 'Mbarara / Fort Portal', 'Editable placeholder for Western Region coordination.', false, 13, true, true);

insert into public.news_articles (
  slug, headline, excerpt, content, category, author, featured_image_url, is_featured, is_published, is_placeholder
) values
  (
    'gen-z-for-mk-rallies-youth-across-the-country',
    'Gen Z for MK rallies youth across the country [Sample Placeholder]',
    'The Gen Z for MK movement continues to inspire young people nationwide through structured regional forums and community participation.',
    'Editable sample article demonstrating official news publishing from the Executive Portal.',
    'News Article',
    'National Communications Desk [Placeholder]',
    '/images/news-rally.jpg',
    true,
    true,
    true
  )
on conflict (slug) do nothing;

insert into public.events (
  slug, title, summary, description, event_date, venue, district, region, image_url, category, registration_open, is_published, is_placeholder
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
    true,
    true
  )
on conflict (slug) do nothing;
