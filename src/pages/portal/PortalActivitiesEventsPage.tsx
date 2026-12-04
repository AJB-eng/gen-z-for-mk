import React, { useEffect, useState } from 'react';
import { Download, Edit3, Plus, Trash2, Upload, Users, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta';
import {
  adminDeleteActivity,
  adminDeleteEvent,
  adminFetchActivities,
  adminFetchEventRegistrations,
  adminFetchEvents,
  adminSaveActivity,
  adminSaveEvent,
  logAdminAction,
  uploadStorageAsset,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type {
  Activity,
  ActivityCategory,
  ActivityStatus,
  EventItem,
  EventRegistrationRecord,
  UgandanRegion,
} from '../../types/database';

function slugify(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const PortalActivitiesEventsPage: React.FC = () => {
  const { adminProfile, hasRole } = useAuth();
  const { showToast } = useToast();
  const canManage = hasRole(['super_admin', 'editor', 'coordinator']);
  const canViewAttendees = hasRole(['super_admin', 'coordinator']);

  const [tab, setTab] = useState<'activities' | 'events'>('activities');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [editActivity, setEditActivity] = useState<Partial<Activity> | null>(null);
  const [editEvent, setEditEvent] = useState<Partial<EventItem> | null>(null);
  const [attendeesEvent, setAttendeesEvent] = useState<EventItem | null>(null);
  const [attendees, setAttendees] = useState<EventRegistrationRecord[]>([]);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [actRes, evtRes] = await Promise.all([adminFetchActivities(), adminFetchEvents()]);
      setActivities(actRes);
      setEvents(evtRes);
    } catch (err) {
      showToast('error', 'Load Error', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editActivity || !adminProfile) return;
    const title = editActivity.title?.trim() || '';
    const slug = editActivity.slug?.trim() || slugify(title);
    if (!title || !editActivity.summary?.trim() || !editActivity.location?.trim()) {
      showToast('error', 'Validation Error', 'Title, summary, and location are required.');
      return;
    }

    setSaving(true);
    try {
      const saved = await adminSaveActivity({
        ...editActivity,
        title,
        slug,
        summary: editActivity.summary.trim(),
        description: editActivity.description?.trim() || editActivity.summary.trim(),
        activity_date: editActivity.activity_date || new Date().toISOString().slice(0, 10),
        location: editActivity.location.trim(),
        region: (editActivity.region as UgandanRegion) || 'National',
        category: (editActivity.category as ActivityCategory) || 'Youth Mobilisation',
        status: (editActivity.status as ActivityStatus) || 'Current Initiative',
      });
      await logAdminAction(
        adminProfile.id,
        adminProfile.email,
        editActivity.id ? 'Updated Activity' : 'Created Activity',
        'activities',
        saved.title
      );
      showToast('success', 'Saved', 'Activity saved.');
      setEditActivity(null);
      loadAll();
    } catch (err) {
      showToast('error', 'Save Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editEvent || !adminProfile) return;
    const title = editEvent.title?.trim() || '';
    const slug = editEvent.slug?.trim() || slugify(title);
    if (!title || !editEvent.venue?.trim() || !editEvent.district?.trim()) {
      showToast('error', 'Validation Error', 'Title, venue, and district are required.');
      return;
    }

    setSaving(true);
    try {
      const saved = await adminSaveEvent({
        ...editEvent,
        title,
        slug,
        summary: editEvent.summary?.trim() || title,
        description: editEvent.description?.trim() || editEvent.summary?.trim() || title,
        event_date: editEvent.event_date || new Date().toISOString(),
        venue: editEvent.venue.trim(),
        district: editEvent.district.trim(),
        region: (editEvent.region as UgandanRegion) || 'Central',
      });
      await logAdminAction(
        adminProfile.id,
        adminProfile.email,
        editEvent.id ? 'Updated Event' : 'Created Event',
        'events',
        saved.title
      );
      showToast('success', 'Saved', 'Event saved.');
      setEditEvent(null);
      loadAll();
    } catch (err) {
      showToast('error', 'Save Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const openAttendees = async (ev: EventItem) => {
    setAttendeesEvent(ev);
    try {
      const list = await adminFetchEventRegistrations(ev.id);
      setAttendees(list);
    } catch (err) {
      showToast('error', 'Access Error', err instanceof Error ? err.message : undefined);
    }
  };

  const exportAttendeesCsv = () => {
    if (!attendeesEvent || attendees.length === 0) return;
    const headers = ['Reference', 'Full Name', 'Email', 'Phone', 'District', 'Chapter', 'Submitted'];
    const rows = attendees.map((a) => [
      a.reference_code,
      a.full_name,
      a.email,
      a.phone,
      a.district,
      a.chapter_or_institution || '',
      a.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${attendeesEvent.slug}-registrations.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageMeta title="Activities & Events Management" />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-black text-2xl text-[#111111]">
              Activities &amp; Events Management
            </h2>
            <p className="text-sm text-zinc-600">
              Manage field programmes, national assemblies, and private delegate registrations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white border border-zinc-200 rounded-full p-1 inline-flex">
              <button
                type="button"
                onClick={() => setTab('activities')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                  tab === 'activities' ? 'bg-[#111111] text-[#FFD000]' : 'text-zinc-700'
                }`}
              >
                Activities ({activities.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('events')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                  tab === 'events' ? 'bg-[#111111] text-[#FFD000]' : 'text-zinc-700'
                }`}
              >
                Events ({events.length})
              </button>
            </div>

            {canManage && (
              <button
                type="button"
                onClick={() =>
                  tab === 'activities'
                    ? setEditActivity({
                        title: '',
                        slug: '',
                        summary: '',
                        description: '',
                        activity_date: new Date().toISOString().slice(0, 10),
                        location: '',
                        region: 'National',
                        category: 'Youth Mobilisation',
                        status: 'Current Initiative',
                        is_published: true,
                      })
                    : setEditEvent({
                        title: '',
                        slug: '',
                        summary: '',
                        description: '',
                        event_date: new Date().toISOString().slice(0, 16),
                        venue: '',
                        district: 'Kampala',
                        region: 'Central',
                        category: 'Youth Assembly',
                        registration_open: true,
                        is_published: true,
                      })
                }
                className="inline-flex items-center gap-1.5 bg-[#FFD000] text-[#111111] font-extrabold text-xs px-4 py-2.5 rounded-full"
              >
                <Plus className="w-4 h-4" />
                <span>{tab === 'activities' ? 'New Activity' : 'New Event'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
          {loading ? (
            <p className="p-10 text-center text-sm text-zinc-500">Loading records...</p>
          ) : tab === 'activities' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="py-3.5 px-4">Activity Title</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Date &amp; Location</th>
                    {canManage && <th className="py-3.5 px-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {activities.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3.5 px-4 font-semibold text-[#111111]">{a.title}</td>
                      <td className="py-3.5 px-4 text-xs text-zinc-600">{a.category}</td>
                      <td className="py-3.5 px-4 text-xs font-bold">{a.status}</td>
                      <td className="py-3.5 px-4 text-xs text-zinc-500">
                        {a.activity_date} • {a.location}
                      </td>
                      {canManage && (
                        <td className="py-3.5 px-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditActivity(a)}
                            className="text-xs font-bold text-[#111111] hover:text-amber-700 inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Delete "${a.title}"?`)) return;
                              await adminDeleteActivity(a.id);
                              loadAll();
                            }}
                            className="text-xs font-bold text-red-600 inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {activities.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-sm text-zinc-500">
                        No activities created yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="py-3.5 px-4">Event Title</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Venue</th>
                    <th className="py-3.5 px-4">Registration</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {events.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-3.5 px-4 font-semibold text-[#111111]">{ev.title}</td>
                      <td className="py-3.5 px-4 text-xs text-zinc-600">
                        {new Date(ev.event_date).toLocaleDateString('en-GB')}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-600">
                        {ev.venue}, {ev.district}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            ev.registration_open
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-zinc-200 text-zinc-700'
                          }`}
                        >
                          {ev.registration_open ? 'Open' : 'Closed'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        {canViewAttendees && (
                          <button
                            type="button"
                            onClick={() => openAttendees(ev)}
                            className="text-xs font-bold text-amber-800 hover:underline inline-flex items-center gap-1"
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>Delegates</span>
                          </button>
                        )}
                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() => setEditEvent(ev)}
                              className="text-xs font-bold text-[#111111] inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!window.confirm(`Delete "${ev.title}"?`)) return;
                                await adminDeleteEvent(ev.id);
                                loadAll();
                              }}
                              className="text-xs font-bold text-red-600 inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                  {events.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-sm text-zinc-500">
                        No events scheduled yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Activity Modal */}
      {editActivity && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="font-display font-black text-lg">
                {editActivity.id ? 'Edit Activity' : 'Create Activity'}
              </h3>
              <button type="button" onClick={() => setEditActivity(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveActivity} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                placeholder="Activity Title *"
                value={editActivity.title || ''}
                onChange={(e) =>
                  setEditActivity({
                    ...editActivity,
                    title: e.target.value,
                    slug: editActivity.id ? editActivity.slug : slugify(e.target.value),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editActivity.category || 'Youth Mobilisation'}
                  onChange={(e) =>
                    setEditActivity({
                      ...editActivity,
                      category: e.target.value as ActivityCategory,
                    })
                  }
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white"
                >
                  <option value="Youth Mobilisation">Youth Mobilisation</option>
                  <option value="Community Engagement">Community Engagement</option>
                  <option value="Projects & Campaigns">Projects &amp; Campaigns</option>
                  <option value="Civic Leadership">Civic Leadership</option>
                  <option value="Campus Outreach">Campus Outreach</option>
                </select>
                <select
                  value={editActivity.status || 'Current Initiative'}
                  onChange={(e) =>
                    setEditActivity({
                      ...editActivity,
                      status: e.target.value as ActivityStatus,
                    })
                  }
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white"
                >
                  <option value="Current Initiative">Current Initiative</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Past Activity">Past Activity</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={editActivity.activity_date || ''}
                  onChange={(e) =>
                    setEditActivity({ ...editActivity, activity_date: e.target.value })
                  }
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Location *"
                  value={editActivity.location || ''}
                  onChange={(e) => setEditActivity({ ...editActivity, location: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Cover image URL"
                  value={editActivity.cover_image_url || ''}
                  onChange={(e) =>
                    setEditActivity({ ...editActivity, cover_image_url: e.target.value })
                  }
                  className="flex-1 px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                />
                <label className="bg-zinc-100 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadStorageAsset('public-media', 'activities', f);
                      setEditActivity({ ...editActivity, cover_image_url: url });
                    }}
                  />
                </label>
              </div>
              <textarea
                rows={2}
                required
                placeholder="Short summary *"
                value={editActivity.summary || ''}
                onChange={(e) => setEditActivity({ ...editActivity, summary: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />
              <textarea
                rows={4}
                required
                placeholder="Full description *"
                value={editActivity.description || ''}
                onChange={(e) => setEditActivity({ ...editActivity, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditActivity(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full text-xs font-extrabold bg-[#FFD000] text-[#111111]"
                >
                  {saving ? 'Saving...' : 'Save Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event Modal */}
      {editEvent && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="font-display font-black text-lg">
                {editEvent.id ? 'Edit Event' : 'Schedule New Event'}
              </h3>
              <button type="button" onClick={() => setEditEvent(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEvent} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                placeholder="Event Title *"
                value={editEvent.title || ''}
                onChange={(e) =>
                  setEditEvent({
                    ...editEvent,
                    title: e.target.value,
                    slug: editEvent.id ? editEvent.slug : slugify(e.target.value),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="datetime-local"
                  value={(editEvent.event_date || '').slice(0, 16)}
                  onChange={(e) =>
                    setEditEvent({
                      ...editEvent,
                      event_date: new Date(e.target.value).toISOString(),
                    })
                  }
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
                <input
                  type="text"
                  placeholder="Category (e.g. National Summit)"
                  value={editEvent.category || ''}
                  onChange={(e) => setEditEvent({ ...editEvent, category: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Venue *"
                  value={editEvent.venue || ''}
                  onChange={(e) => setEditEvent({ ...editEvent, venue: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="District *"
                  value={editEvent.district || ''}
                  onChange={(e) => setEditEvent({ ...editEvent, district: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Short summary *"
                value={editEvent.summary || ''}
                onChange={(e) => setEditEvent({ ...editEvent, summary: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />
              <textarea
                rows={4}
                required
                placeholder="Full event description & agenda *"
                value={editEvent.description || ''}
                onChange={(e) => setEditEvent({ ...editEvent, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />
              <label className="inline-flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={Boolean(editEvent.registration_open)}
                  onChange={(e) =>
                    setEditEvent({ ...editEvent, registration_open: e.target.checked })
                  }
                />
                <span>Accepting online delegate registrations</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditEvent(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full text-xs font-extrabold bg-[#FFD000] text-[#111111]"
                >
                  {saving ? 'Saving...' : 'Save Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Private Event Registrations Viewer */}
      {attendeesEvent && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <div>
                <h3 className="font-display font-black text-lg text-[#111111]">
                  Registered Delegates — {attendeesEvent.title}
                </h3>
                <p className="text-xs text-zinc-500">
                  Confidential participant list ({attendees.length} records)
                </p>
              </div>
              <div className="flex items-center gap-2">
                {attendees.length > 0 && (
                  <button
                    type="button"
                    onClick={exportAttendeesCsv}
                    className="inline-flex items-center gap-1 bg-[#111111] text-[#FFD000] text-xs font-bold px-3.5 py-1.5 rounded-full"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                )}
                <button type="button" onClick={() => setAttendeesEvent(null)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto mt-3">
              {attendees.length === 0 ? (
                <p className="py-10 text-center text-sm text-zinc-500">
                  No participant registrations recorded yet.
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 uppercase text-zinc-500">
                    <tr>
                      <th className="p-2.5">Ref</th>
                      <th className="p-2.5">Full Name</th>
                      <th className="p-2.5">Contact</th>
                      <th className="p-2.5">District / Chapter</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {attendees.map((att) => (
                      <tr key={att.id}>
                        <td className="p-2.5 font-mono font-bold">{att.reference_code}</td>
                        <td className="p-2.5 font-semibold">{att.full_name}</td>
                        <td className="p-2.5">
                          {att.email} • {att.phone}
                        </td>
                        <td className="p-2.5">
                          {att.district}
                          {att.chapter_or_institution ? ` (${att.chapter_or_institution})` : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
