export type AdminRole = 'super_admin' | 'editor' | 'coordinator' | 'viewer';

export type UgandanRegion = 'National' | 'Central' | 'Eastern' | 'Northern' | 'Western';

export type HierarchyLevel = 'national' | 'regional' | 'district' | 'structure';

export type NewsCategory =
  | 'News Article'
  | 'Official Announcement'
  | 'Press Release'
  | 'Organisational Update';

export type ActivityCategory =
  | 'Youth Mobilisation'
  | 'Community Engagement'
  | 'Projects & Campaigns'
  | 'Civic Leadership'
  | 'Campus Outreach';

export type ActivityStatus = 'Upcoming' | 'Current Initiative' | 'Past Activity';

export type ReportCategory =
  | 'Activity Reports'
  | 'Annual Reports'
  | 'Project Reports'
  | 'Organisational Updates'
  | 'Official Publications';

export type DocumentCategory =
  | 'Organisational Guidelines'
  | 'Resolutions'
  | 'Policies'
  | 'Official Resources'
  | 'Downloadable Forms';

export type ParticipationType =
  | 'member'
  | 'volunteer'
  | 'campus_mobiliser'
  | 'professional_network';

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  assigned_region?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminAuditLog {
  id: string;
  actor_id: string | null;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_label: string;
  created_at: string;
}

export interface LeadershipProfile {
  id: string;
  full_name: string;
  position_title: string;
  hierarchy_level: HierarchyLevel;
  structure_unit: string;
  region: UgandanRegion;
  district?: string | null;
  short_bio: string;
  photo_url?: string | null;
  contact_email?: string | null;
  social_x?: string | null;
  social_linkedin?: string | null;
  show_contact: boolean;
  display_order: number;
  is_published: boolean;
  is_placeholder: boolean;
  created_at: string;
  updated_at: string;
}

export interface MembershipRegistration {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  region: string;
  district: string;
  areas_of_interest: string[];
  participation_type: ParticipationType;
  notes?: string | null;
  consent_granted: boolean;
  status: 'pending' | 'verified' | 'archived';
  created_at: string;
}

export interface NewsArticle {
  id: string;
  slug: string;
  headline: string;
  excerpt: string;
  content: string;
  category: NewsCategory;
  author: string;
  featured_image_url?: string | null;
  is_featured: boolean;
  is_published: boolean;
  is_placeholder: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  activity_date: string;
  location: string;
  region: UgandanRegion;
  category: ActivityCategory;
  status: ActivityStatus;
  cover_image_url?: string | null;
  gallery_urls: string[];
  is_published: boolean;
  is_placeholder: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  event_date: string;
  end_date?: string | null;
  venue: string;
  district: string;
  region: UgandanRegion;
  image_url?: string | null;
  category: string;
  registration_open: boolean;
  capacity?: number | null;
  is_published: boolean;
  is_placeholder: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventRegistrationInput {
  event_id: string;
  full_name: string;
  email: string;
  phone: string;
  district: string;
  chapter_or_institution?: string;
  consent_granted: boolean;
  reference_code: string;
}

export interface EventRegistrationRecord extends EventRegistrationInput {
  id: string;
  created_at: string;
}

export interface ReportItem {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  file_url: string;
  file_size_label: string;
  published_date: string;
  is_public: boolean;
  is_placeholder: boolean;
  created_at: string;
  updated_at: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  description: string;
  category: DocumentCategory;
  file_url: string;
  file_size_label: string;
  version_label: string;
  published_date: string;
  is_public: boolean;
  is_placeholder: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  status: 'unread' | 'reviewed' | 'archived';
  created_at: string;
}

export interface DashboardCounts {
  total_members: number;
  published_news: number;
  upcoming_events: number;
  uploaded_reports: number;
  uploaded_documents: number;
  leadership_profiles: number;
  unread_messages: number;
}
