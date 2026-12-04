import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, Upload, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta';
import {
  adminDeleteNews,
  adminFetchNews,
  adminSaveNews,
  logAdminAction,
  uploadStorageAsset,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { NewsArticle, NewsCategory } from '../../types/database';

function slugify(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const PortalNewsPage: React.FC = () => {
  const { adminProfile, hasRole } = useAuth();
  const { showToast } = useToast();
  const canEdit = hasRole(['super_admin', 'editor']);

  const [items, setItems] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<NewsArticle> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminFetchNews();
      setItems(data);
    } catch (err) {
      showToast('error', 'Failed to load news', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing({
      headline: '',
      slug: '',
      category: 'News Article',
      author: 'National Communications Desk',
      excerpt: '',
      content: '',
      featured_image_url: '',
      is_featured: false,
      is_published: true,
      published_at: new Date().toISOString(),
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const url = await uploadStorageAsset('public-media', 'news', file);
      setEditing({ ...editing, featured_image_url: url });
      showToast('success', 'Image Uploaded', 'Featured image uploaded to public-media.');
    } catch (err) {
      showToast('error', 'Upload Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !adminProfile) return;
    const headline = editing.headline?.trim() || '';
    const slug = (editing.slug?.trim() || slugify(headline));
    if (!headline || !slug || !editing.excerpt?.trim() || !editing.content?.trim()) {
      showToast('error', 'Validation Error', 'Headline, excerpt, and full content are required.');
      return;
    }

    setSaving(true);
    try {
      const saved = await adminSaveNews({
        ...editing,
        headline,
        slug,
        excerpt: editing.excerpt.trim(),
        content: editing.content.trim(),
        category: (editing.category as NewsCategory) || 'News Article',
        author: editing.author?.trim() || 'National Communications Desk',
      });
      await logAdminAction(
        adminProfile.id,
        adminProfile.email,
        editing.id ? 'Updated News Article' : 'Created News Article',
        'news_articles',
        saved.headline
      );
      showToast('success', 'Saved', 'Article saved successfully.');
      setEditing(null);
      load();
    } catch (err) {
      showToast('error', 'Save Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: NewsArticle) => {
    if (!adminProfile || !window.confirm(`Delete "${item.headline}" permanently?`)) return;
    try {
      await adminDeleteNews(item.id);
      await logAdminAction(
        adminProfile.id,
        adminProfile.email,
        'Deleted News Article',
        'news_articles',
        item.headline
      );
      showToast('info', 'Deleted', 'Article removed.');
      load();
    } catch (err) {
      showToast('error', 'Delete Failed', err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <>
      <PageMeta title="News & Announcements Management" />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-black text-2xl text-[#111111]">
              News &amp; Announcements Management
            </h2>
            <p className="text-sm text-zinc-600">
              Create, edit, publish, and manage official news articles, announcements, and press
              releases.
            </p>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={openNew}
              className="inline-flex items-center gap-2 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-full"
            >
              <Plus className="w-4 h-4" />
              <span>New Article / Announcement</span>
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
          {loading ? (
            <p className="p-10 text-center text-sm text-zinc-500">Loading articles...</p>
          ) : items.length === 0 ? (
            <p className="p-10 text-center text-sm text-zinc-500">
              No articles in the database yet. Click &ldquo;New Article / Announcement&rdquo; to
              publish.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="py-3.5 px-4">Headline</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Published Date</th>
                    {canEdit && <th className="py-3.5 px-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50/70">
                      <td className="py-3.5 px-4 font-semibold text-[#111111] max-w-sm">
                        <p className="truncate">{item.headline}</p>
                        {item.is_featured && (
                          <span className="text-[10px] font-extrabold uppercase bg-[#FFD000] text-[#111111] px-2 py-0.5 rounded-full">
                            Featured
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-600">{item.category}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            item.is_published
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-zinc-200 text-zinc-700'
                          }`}
                        >
                          {item.is_published ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-500">
                        {new Date(item.published_at).toLocaleDateString('en-GB')}
                      </td>
                      {canEdit && (
                        <td className="py-3.5 px-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditing(item)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:text-amber-700"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
              <h3 className="font-display font-black text-xl text-[#111111]">
                {editing.id ? 'Edit Article / Announcement' : 'Create Article / Announcement'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-700 mb-1">
                  Headline *
                </label>
                <input
                  type="text"
                  required
                  value={editing.headline || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      headline: e.target.value,
                      slug: editing.id ? editing.slug : slugify(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-700 mb-1">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.slug || ''}
                    onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={editing.category || 'News Article'}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value as NewsCategory })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white"
                  >
                    <option value="News Article">News Article</option>
                    <option value="Official Announcement">Official Announcement</option>
                    <option value="Press Release">Press Release</option>
                    <option value="Organisational Update">Organisational Update</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-700 mb-1">
                    Author / Issuing Desk *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.author || ''}
                    onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-700 mb-1">
                    Featured Image
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editing.featured_image_url || ''}
                      onChange={(e) =>
                        setEditing({ ...editing, featured_image_url: e.target.value })
                      }
                      placeholder="Image URL or upload"
                      className="flex-1 px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 bg-zinc-100 hover:bg-zinc-200 text-[#111111] font-bold text-xs px-3 py-2 rounded-xl cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-zinc-700 mb-1">
                  Short Summary / Excerpt *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editing.excerpt || ''}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-zinc-700 mb-1">
                  Full Article Content *
                </label>
                <textarea
                  rows={6}
                  required
                  value={editing.content || ''}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#111111]">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.is_published)}
                    onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                    className="accent-[#111111]"
                  />
                  <span>Publish publicly</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#111111]">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.is_featured)}
                    onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                    className="accent-[#111111]"
                  />
                  <span>Highlight as Featured News</span>
                </label>
              </div>

              <div className="pt-4 border-t border-zinc-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold bg-zinc-100 text-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full text-xs font-extrabold bg-[#FFD000] text-[#111111]"
                >
                  {saving ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
