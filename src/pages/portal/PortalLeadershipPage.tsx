import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, Upload, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta';
import {
  adminDeleteLeadership,
  adminFetchLeadership,
  adminSaveLeadership,
  logAdminAction,
  uploadStorageAsset,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { HierarchyLevel, LeadershipProfile, UgandanRegion } from '../../types/database';

export const PortalLeadershipPage: React.FC = () => {
  const { adminProfile, hasRole } = useAuth();
  const { showToast } = useToast();
  const canEdit = hasRole(['super_admin', 'editor', 'coordinator']);

  const [leaders, setLeaders] = useState<LeadershipProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<LeadershipProfile> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setLeaders(await adminFetchLeadership());
    } catch (err) {
      showToast('error', 'Load Error', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !adminProfile) return;
    if (!editing.full_name?.trim() || !editing.position_title?.trim() || !editing.short_bio?.trim()) {
      showToast('error', 'Validation Error', 'Full name, position title, and biography are required.');
      return;
    }
    setSaving(true);
    try {
      const saved = await adminSaveLeadership({
        ...editing,
        full_name: editing.full_name.trim(),
        position_title: editing.position_title.trim(),
        hierarchy_level: (editing.hierarchy_level as HierarchyLevel) || 'national',
        structure_unit: editing.structure_unit?.trim() || 'National Executive Committee',
        region: (editing.region as UgandanRegion) || 'National',
        short_bio: editing.short_bio.trim(),
      });
      await logAdminAction(
        adminProfile.id,
        adminProfile.email,
        editing.id ? 'Updated Leadership Profile' : 'Added Leadership Profile',
        'leadership_profiles',
        `${saved.position_title} (${saved.full_name})`
      );
      showToast('success', 'Saved', 'Leadership profile saved.');
      setEditing(null);
      load();
    } catch (err) {
      showToast('error', 'Save Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageMeta title="Leadership Directory Management" />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-black text-2xl text-[#111111]">
              Leadership Directory Management
            </h2>
            <p className="text-sm text-zinc-600">
              Organise National, Regional, District, and Specialised Structures.
            </p>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() =>
                setEditing({
                  full_name: '',
                  position_title: '',
                  hierarchy_level: 'national',
                  structure_unit: 'National Executive Committee',
                  region: 'National',
                  district: '',
                  short_bio: '',
                  photo_url: '',
                  contact_email: '',
                  show_contact: false,
                  display_order: 50,
                  is_published: true,
                })
              }
              className="inline-flex items-center gap-1.5 bg-[#FFD000] text-[#111111] font-extrabold text-xs px-5 py-2.5 rounded-full"
            >
              <Plus className="w-4 h-4" />
              <span>Add Leader Profile</span>
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
          {loading ? (
            <p className="p-10 text-center text-sm text-zinc-500">Loading directory...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="py-3.5 px-4">Order</th>
                    <th className="py-3.5 px-4">Name &amp; Title</th>
                    <th className="py-3.5 px-4">Hierarchy</th>
                    <th className="py-3.5 px-4">Region / District</th>
                    {canEdit && <th className="py-3.5 px-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {leaders.map((l) => (
                    <tr key={l.id}>
                      <td className="py-3.5 px-4 text-xs font-mono text-zinc-500">
                        #{l.display_order}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#111111]">{l.full_name}</p>
                        <p className="text-xs text-zinc-500">{l.position_title}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs capitalize font-semibold">
                        {l.hierarchy_level} • {l.structure_unit}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-600">
                        {l.region}
                        {l.district ? ` (${l.district})` : ''}
                      </td>
                      {canEdit && (
                        <td className="py-3.5 px-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditing(l)}
                            className="text-xs font-bold text-[#111111] inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Delete "${l.full_name}"?`)) return;
                              await adminDeleteLeadership(l.id);
                              load();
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
                  {leaders.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-sm text-zinc-500">
                        No leadership profiles recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="font-display font-black text-lg">
                {editing.id ? 'Edit Leadership Profile' : 'Add Leadership Profile'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={editing.full_name || ''}
                  onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Position / Title *"
                  value={editing.position_title || ''}
                  onChange={(e) => setEditing({ ...editing, position_title: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editing.hierarchy_level || 'national'}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      hierarchy_level: e.target.value as HierarchyLevel,
                    })
                  }
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white"
                >
                  <option value="national">National Leadership</option>
                  <option value="regional">Regional Leadership</option>
                  <option value="district">District Leadership</option>
                  <option value="structure">Specialised Structure</option>
                </select>

                <input
                  type="text"
                  placeholder="Structure Unit"
                  value={editing.structure_unit || ''}
                  onChange={(e) => setEditing({ ...editing, structure_unit: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <select
                  value={editing.region || 'National'}
                  onChange={(e) =>
                    setEditing({ ...editing, region: e.target.value as UgandanRegion })
                  }
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white"
                >
                  <option value="National">National</option>
                  <option value="Central">Central</option>
                  <option value="Eastern">Eastern</option>
                  <option value="Northern">Northern</option>
                  <option value="Western">Western</option>
                </select>
                <input
                  type="text"
                  placeholder="District (optional)"
                  value={editing.district || ''}
                  onChange={(e) => setEditing({ ...editing, district: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
                <input
                  type="number"
                  placeholder="Sort Order"
                  value={editing.display_order ?? 50}
                  onChange={(e) =>
                    setEditing({ ...editing, display_order: Number(e.target.value) })
                  }
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Profile Photograph URL"
                  value={editing.photo_url || ''}
                  onChange={(e) => setEditing({ ...editing, photo_url: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                />
                <label className="bg-zinc-100 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadStorageAsset('public-media', 'leadership', f);
                      setEditing({ ...editing, photo_url: url });
                    }}
                  />
                </label>
              </div>

              <textarea
                rows={3}
                required
                placeholder="Short Official Biography *"
                value={editing.short_bio || ''}
                onChange={(e) => setEditing({ ...editing, short_bio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  placeholder="Official Contact Email (optional)"
                  value={editing.contact_email || ''}
                  onChange={(e) => setEditing({ ...editing, contact_email: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-zinc-300 text-xs"
                />
                <input
                  type="url"
                  placeholder="Official X URL (optional)"
                  value={editing.social_x || ''}
                  onChange={(e) => setEditing({ ...editing, social_x: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-zinc-300 text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.show_contact)}
                    onChange={(e) => setEditing({ ...editing, show_contact: e.target.checked })}
                  />
                  <span>Authorise displaying contact/social links publicly</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.is_published)}
                    onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                  />
                  <span>Publish profile</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full text-xs font-extrabold bg-[#FFD000] text-[#111111]"
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
