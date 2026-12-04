import {
  BACKEND_NOT_CONFIGURED_MESSAGE,
  isSupabaseConfigured,
  requireSupabaseClient,
  supabase,
} from '../lib/supabase';
import {
  PLACEHOLDER_ACTIVITIES,
  PLACEHOLDER_DOCUMENTS,
  PLACEHOLDER_EVENTS,
  PLACEHOLDER_LEADERSHIP,
  PLACEHOLDER_NEWS,
  PLACEHOLDER_REPORTS,
} from '../data/placeholderData';
import type {
  Activity,
  AdminAuditLog,
  AdminProfile,
  AdminRole,
  ContactMessage,
  DashboardCounts,
  DocumentItem,
  EventItem,
  EventRegistrationInput,
  EventRegistrationRecord,
  LeadershipProfile,
  MembershipRegistration,
  NewsArticle,
  ParticipationType,
  ReportItem,
} from '../types/database';

export interface DataResult<T> {
  data: T;
  usingPlaceholders: boolean;
  error?: string;
}

// ============================================================================
// PUBLIC READ SERVICES (Live Supabase when configured, explicit placeholders otherwise)
// ============================================================================

export async function fetchPublishedNews(): Promise<DataResult<NewsArticle[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: PLACEHOLDER_NEWS, usingPlaceholders: true };
  }
  const { data, error } = await supabase
    .from('news_articles')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  if (error) {
    return { data: [], usingPlaceholders: false, error: error.message };
  }
  return { data: (data as NewsArticle[]) ?? [], usingPlaceholders: false };
}

export async function fetchNewsBySlug(slug: string): Promise<DataResult<NewsArticle | null>> {
  if (!isSupabaseConfigured || !supabase) {
    const found = PLACEHOLDER_NEWS.find((item) => item.slug === slug) ?? null;
    return { data: found, usingPlaceholders: true };
  }
  const { data, error } = await supabase
    .from('news_articles')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    return { data: null, usingPlaceholders: false, error: error.message };
  }
  return { data: (data as NewsArticle | null) ?? null, usingPlaceholders: false };
}

export async function fetchLeadershipDirectory(): Promise<DataResult<LeadershipProfile[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: PLACEHOLDER_LEADERSHIP, usingPlaceholders: true };
  }
  const { data, error } = await supabase
    .from('leadership_profiles')
    .select('*')
    .eq('is_published', true)
    .order('display_order', { ascending: true });

  if (error) {
    return { data: [], usingPlaceholders: false, error: error.message };
  }
  return { data: (data as LeadershipProfile[]) ?? [], usingPlaceholders: false };
}

export async function fetchPublishedActivities(): Promise<DataResult<Activity[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: PLACEHOLDER_ACTIVITIES, usingPlaceholders: true };
  }
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('is_published', true)
    .order('activity_date', { ascending: false });

  if (error) {
    return { data: [], usingPlaceholders: false, error: error.message };
  }
  return { data: (data as Activity[]) ?? [], usingPlaceholders: false };
}

export async function fetchActivityBySlug(slug: string): Promise<DataResult<Activity | null>> {
  if (!isSupabaseConfigured || !supabase) {
    const found = PLACEHOLDER_ACTIVITIES.find((a) => a.slug === slug) ?? null;
    return { data: found, usingPlaceholders: true };
  }
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    return { data: null, usingPlaceholders: false, error: error.message };
  }
  return { data: (data as Activity | null) ?? null, usingPlaceholders: false };
}

export async function fetchPublishedEvents(): Promise<DataResult<EventItem[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: PLACEHOLDER_EVENTS, usingPlaceholders: true };
  }
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('is_published', true)
    .order('event_date', { ascending: true });

  if (error) {
    return { data: [], usingPlaceholders: false, error: error.message };
  }
  return { data: (data as EventItem[]) ?? [], usingPlaceholders: false };
}

export async function fetchEventBySlug(slug: string): Promise<DataResult<EventItem | null>> {
  if (!isSupabaseConfigured || !supabase) {
    const found = PLACEHOLDER_EVENTS.find((e) => e.slug === slug) ?? null;
    return { data: found, usingPlaceholders: true };
  }
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    return { data: null, usingPlaceholders: false, error: error.message };
  }
  return { data: (data as EventItem | null) ?? null, usingPlaceholders: false };
}

export async function fetchPublicReports(): Promise<DataResult<ReportItem[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: PLACEHOLDER_REPORTS, usingPlaceholders: true };
  }
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('is_public', true)
    .order('published_date', { ascending: false });

  if (error) {
    return { data: [], usingPlaceholders: false, error: error.message };
  }
  return { data: (data as ReportItem[]) ?? [], usingPlaceholders: false };
}

export async function fetchPublicDocuments(): Promise<DataResult<DocumentItem[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: PLACEHOLDER_DOCUMENTS, usingPlaceholders: true };
  }
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('is_public', true)
    .order('published_date', { ascending: false });

  if (error) {
    return { data: [], usingPlaceholders: false, error: error.message };
  }
  return { data: (data as DocumentItem[]) ?? [], usingPlaceholders: false };
}

// ============================================================================
// PUBLIC SUBMISSIONS (NEVER SIMULATED — REQUIRES LIVE SUPABASE BACKEND)
// ============================================================================

export interface MembershipSubmissionPayload {
  full_name: string;
  email: string;
  phone: string;
  region: string;
  district: string;
  areas_of_interest: string[];
  participation_type: ParticipationType;
  notes?: string;
  consent_granted: boolean;
}

export async function submitMembershipRegistration(
  payload: MembershipSubmissionPayload
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(BACKEND_NOT_CONFIGURED_MESSAGE);
  }
  const { error } = await supabase.from('membership_registrations').insert([
    {
      full_name: payload.full_name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      region: payload.region,
      district: payload.district,
      areas_of_interest: payload.areas_of_interest,
      participation_type: payload.participation_type,
      notes: payload.notes?.trim() || null,
      consent_granted: payload.consent_granted,
      status: 'pending',
    },
  ]);

  if (error) {
    throw new Error(error.message);
  }
}

export async function submitEventRegistration(
  payload: Omit<EventRegistrationInput, 'reference_code'>
): Promise<{ referenceCode: string }> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(BACKEND_NOT_CONFIGURED_MESSAGE);
  }
  const randomSuffix = crypto.getRandomValues(new Uint32Array(1))[0]
    .toString(36)
    .toUpperCase()
    .slice(0, 6);
  const referenceCode = `GZMK-${randomSuffix}`;

  const { error } = await supabase.from('event_registrations').insert([
    {
      event_id: payload.event_id,
      full_name: payload.full_name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      district: payload.district.trim(),
      chapter_or_institution: payload.chapter_or_institution?.trim() || null,
      consent_granted: payload.consent_granted,
      reference_code: referenceCode,
    },
  ]);

  if (error) {
    throw new Error(error.message);
  }
  return { referenceCode };
}

export async function submitContactInquiry(payload: {
  full_name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(BACKEND_NOT_CONFIGURED_MESSAGE);
  }
  const { error } = await supabase.from('contact_messages').insert([
    {
      full_name: payload.full_name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone?.trim() || null,
      subject: payload.subject.trim(),
      message: payload.message.trim(),
      status: 'unread',
    },
  ]);

  if (error) {
    throw new Error(error.message);
  }
}

// ============================================================================
// EXECUTIVE PORTAL SERVICES (STRICTLY AUTHENTICATED + RLS ENFORCED)
// ============================================================================

export async function logAdminAction(
  actorId: string,
  actorEmail: string,
  action: string,
  entityType: string,
  entityLabel: string
): Promise<void> {
  const client = requireSupabaseClient();
  await client.from('admin_audit_logs').insert([
    {
      actor_id: actorId,
      actor_email: actorEmail,
      action,
      entity_type: entityType,
      entity_label: entityLabel,
    },
  ]);
}

export async function fetchExecutiveDashboardOverview(): Promise<{
  counts: DashboardCounts;
  recentLogs: AdminAuditLog[];
}> {
  const client = requireSupabaseClient();

  const [rpcRes, logsRes] = await Promise.all([
    client.rpc('get_executive_dashboard_counts'),
    client
      .from('admin_audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10),
  ]);

  if (rpcRes.error) {
    throw new Error(rpcRes.error.message);
  }

  return {
    counts: rpcRes.data as DashboardCounts,
    recentLogs: ((logsRes.data as AdminAuditLog[]) ?? []),
  };
}

export async function uploadStorageAsset(
  bucket: 'public-media' | 'public-publications',
  folder: string,
  file: File
): Promise<string> {
  const client = requireSupabaseClient();
  const safeExt = file.name.split('.').pop()?.toLowerCase() || 'bin';
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .slice(0, 48);
  const path = `${folder}/${Date.now()}-${safeBase}.${safeExt}`;

  const { error } = await client.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    throw new Error(`File upload failed: ${error.message}`);
  }

  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

// --- Admin News CRUD ---
export async function adminFetchNews(): Promise<NewsArticle[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('news_articles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as NewsArticle[]) ?? [];
}

export async function adminSaveNews(
  article: Partial<NewsArticle> & {
    slug: string;
    headline: string;
    excerpt: string;
    content: string;
    category: NewsArticle['category'];
    author: string;
  }
): Promise<NewsArticle> {
  const client = requireSupabaseClient();
  const payload = { ...article, updated_at: new Date().toISOString() };
  const query = article.id
    ? client.from('news_articles').update(payload).eq('id', article.id).select().single()
    : client.from('news_articles').insert([payload]).select().single();

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as NewsArticle;
}

export async function adminDeleteNews(id: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('news_articles').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// --- Admin Activities CRUD ---
export async function adminFetchActivities(): Promise<Activity[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('activities')
    .select('*')
    .order('activity_date', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as Activity[]) ?? [];
}

export async function adminSaveActivity(
  activity: Partial<Activity> & {
    slug: string;
    title: string;
    summary: string;
    description: string;
    activity_date: string;
    location: string;
    category: Activity['category'];
    status: Activity['status'];
  }
): Promise<Activity> {
  const client = requireSupabaseClient();
  const payload = { ...activity, updated_at: new Date().toISOString() };
  const query = activity.id
    ? client.from('activities').update(payload).eq('id', activity.id).select().single()
    : client.from('activities').insert([payload]).select().single();
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Activity;
}

export async function adminDeleteActivity(id: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('activities').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// --- Admin Events CRUD ---
export async function adminFetchEvents(): Promise<EventItem[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('events')
    .select('*')
    .order('event_date', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as EventItem[]) ?? [];
}

export async function adminSaveEvent(
  eventItem: Partial<EventItem> & {
    slug: string;
    title: string;
    summary: string;
    description: string;
    event_date: string;
    venue: string;
    district: string;
  }
): Promise<EventItem> {
  const client = requireSupabaseClient();
  const payload = { ...eventItem, updated_at: new Date().toISOString() };
  const query = eventItem.id
    ? client.from('events').update(payload).eq('id', eventItem.id).select().single()
    : client.from('events').insert([payload]).select().single();
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as EventItem;
}

export async function adminDeleteEvent(id: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('events').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminFetchEventRegistrations(
  eventId?: string
): Promise<EventRegistrationRecord[]> {
  const client = requireSupabaseClient();
  let query = client
    .from('event_registrations')
    .select('*')
    .order('created_at', { ascending: false });
  if (eventId) {
    query = query.eq('event_id', eventId);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as EventRegistrationRecord[]) ?? [];
}

// --- Admin Reports & Documents CRUD ---
export async function adminFetchReports(): Promise<ReportItem[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('reports')
    .select('*')
    .order('published_date', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ReportItem[]) ?? [];
}

export async function adminSaveReport(
  report: Partial<ReportItem> & {
    title: string;
    description: string;
    category: ReportItem['category'];
    file_url: string;
  }
): Promise<ReportItem> {
  const client = requireSupabaseClient();
  const payload = { ...report, updated_at: new Date().toISOString() };
  const query = report.id
    ? client.from('reports').update(payload).eq('id', report.id).select().single()
    : client.from('reports').insert([payload]).select().single();
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as ReportItem;
}

export async function adminDeleteReport(id: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('reports').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminFetchDocuments(): Promise<DocumentItem[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('documents')
    .select('*')
    .order('published_date', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as DocumentItem[]) ?? [];
}

export async function adminSaveDocument(
  doc: Partial<DocumentItem> & {
    title: string;
    description: string;
    category: DocumentItem['category'];
    file_url: string;
  }
): Promise<DocumentItem> {
  const client = requireSupabaseClient();
  const payload = { ...doc, updated_at: new Date().toISOString() };
  const query = doc.id
    ? client.from('documents').update(payload).eq('id', doc.id).select().single()
    : client.from('documents').insert([payload]).select().single();
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as DocumentItem;
}

export async function adminDeleteDocument(id: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('documents').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// --- Admin Leadership CRUD ---
export async function adminFetchLeadership(): Promise<LeadershipProfile[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('leadership_profiles')
    .select('*')
    .order('display_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as LeadershipProfile[]) ?? [];
}

export async function adminSaveLeadership(
  profile: Partial<LeadershipProfile> & {
    full_name: string;
    position_title: string;
    hierarchy_level: LeadershipProfile['hierarchy_level'];
    structure_unit: string;
    region: LeadershipProfile['region'];
    short_bio: string;
  }
): Promise<LeadershipProfile> {
  const client = requireSupabaseClient();
  const payload = { ...profile, updated_at: new Date().toISOString() };
  const query = profile.id
    ? client.from('leadership_profiles').update(payload).eq('id', profile.id).select().single()
    : client.from('leadership_profiles').insert([payload]).select().single();
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as LeadershipProfile;
}

export async function adminDeleteLeadership(id: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('leadership_profiles').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// --- Admin Membership & Inquiries ---
export async function adminFetchMemberships(): Promise<MembershipRegistration[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('membership_registrations')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as MembershipRegistration[]) ?? [];
}

export async function adminUpdateMembershipStatus(
  id: string,
  status: MembershipRegistration['status']
): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client
    .from('membership_registrations')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminFetchContactMessages(): Promise<ContactMessage[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ContactMessage[]) ?? [];
}

export async function adminUpdateContactStatus(
  id: string,
  status: ContactMessage['status']
): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client
    .from('contact_messages')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

// --- Admin Users & Role Management (super_admin) ---
export async function adminFetchAdminUsers(): Promise<AdminProfile[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('admin_profiles')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as AdminProfile[]) ?? [];
}

export async function adminUpdateUserRole(
  id: string,
  updates: { role?: AdminRole; is_active?: boolean; assigned_region?: string | null }
): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client
    .from('admin_profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminRegisterAdminProfileRecord(payload: {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  assigned_region?: string;
}): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('admin_profiles').insert([
    {
      id: payload.id.trim(),
      email: payload.email.trim().toLowerCase(),
      full_name: payload.full_name.trim(),
      role: payload.role,
      assigned_region: payload.assigned_region || null,
      is_active: true,
    },
  ]);
  if (error) throw new Error(error.message);
}
