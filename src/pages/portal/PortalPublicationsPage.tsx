import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, Upload, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta';
import {
  adminDeleteDocument,
  adminDeleteReport,
  adminFetchDocuments,
  adminFetchReports,
  adminSaveDocument,
  adminSaveReport,
  logAdminAction,
  uploadStorageAsset,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type {
  DocumentCategory,
  DocumentItem,
  ReportCategory,
  ReportItem,
} from '../../types/database';

export const PortalPublicationsPage: React.FC = () => {
  const { adminProfile, hasRole } = useAuth();
  const { showToast } = useToast();
  const canEdit = hasRole(['super_admin', 'editor']);

  const [tab, setTab] = useState<'reports' | 'documents'>('reports');
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [editReport, setEditReport] = useState<Partial<ReportItem> | null>(null);
  const [editDoc, setEditDoc] = useState<Partial<DocumentItem> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [repRes, docRes] = await Promise.all([adminFetchReports(), adminFetchDocuments()]);
      setReports(repRes);
      setDocuments(docRes);
    } catch (err) {
      showToast('error', 'Load Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePdfUpload = async (file: File, target: 'report' | 'document') => {
    setUploading(true);
    try {
      const url = await uploadStorageAsset('public-publications', `${target}s`, file);
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      const label = sizeKb > 1024 ? `PDF • ${(sizeKb / 1024).toFixed(1)} MB` : `PDF • ${sizeKb} KB`;
      if (target === 'report' && editReport) {
        setEditReport({ ...editReport, file_url: url, file_size_label: label });
      }
      if (target === 'document' && editDoc) {
        setEditDoc({ ...editDoc, file_url: url, file_size_label: label });
      }
      showToast('success', 'PDF Uploaded', 'Document stored in public-publications.');
    } catch (err) {
      showToast('error', 'Upload Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setUploading(false);
    }
  };

  const saveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editReport || !adminProfile) return;
    if (!editReport.title?.trim() || !editReport.file_url?.trim()) {
      showToast('error', 'Validation Error', 'Title and PDF file URL are required.');
      return;
    }
    setSaving(true);
    try {
      const saved = await adminSaveReport({
        ...editReport,
        title: editReport.title.trim(),
        description: editReport.description?.trim() || editReport.title.trim(),
        category: (editReport.category as ReportCategory) || 'Activity Reports',
        file_url: editReport.file_url.trim(),
      });
      await logAdminAction(
        adminProfile.id,
        adminProfile.email,
        editReport.id ? 'Updated Report' : 'Uploaded Report',
        'reports',
        saved.title
      );
      showToast('success', 'Report Saved', saved.title);
      setEditReport(null);
      load();
    } catch (err) {
      showToast('error', 'Save Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const saveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDoc || !adminProfile) return;
    if (!editDoc.title?.trim() || !editDoc.file_url?.trim()) {
      showToast('error', 'Validation Error', 'Title and PDF file URL are required.');
      return;
    }
    setSaving(true);
    try {
      const saved = await adminSaveDocument({
        ...editDoc,
        title: editDoc.title.trim(),
        description: editDoc.description?.trim() || editDoc.title.trim(),
        category: (editDoc.category as DocumentCategory) || 'Organisational Guidelines',
        file_url: editDoc.file_url.trim(),
      });
      await logAdminAction(
        adminProfile.id,
        adminProfile.email,
        editDoc.id ? 'Updated Document' : 'Uploaded Document',
        'documents',
        saved.title
      );
      showToast('success', 'Document Saved', saved.title);
      setEditDoc(null);
      load();
    } catch (err) {
      showToast('error', 'Save Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageMeta title="Reports & Documents Management" />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-black text-2xl text-[#111111]">
              Reports &amp; Documents Library
            </h2>
            <p className="text-sm text-zinc-600">
              Upload official PDF reports, guidelines, policies, and resolutions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white border border-zinc-200 rounded-full p-1 inline-flex">
              <button
                type="button"
                onClick={() => setTab('reports')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                  tab === 'reports' ? 'bg-[#111111] text-[#FFD000]' : 'text-zinc-700'
                }`}
              >
                Reports ({reports.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('documents')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                  tab === 'documents' ? 'bg-[#111111] text-[#FFD000]' : 'text-zinc-700'
                }`}
              >
                Documents ({documents.length})
              </button>
            </div>

            {canEdit && (
              <button
                type="button"
                onClick={() =>
                  tab === 'reports'
                    ? setEditReport({
                        title: '',
                        description: '',
                        category: 'Activity Reports',
                        file_url: '',
                        file_size_label: 'PDF Document',
                        published_date: new Date().toISOString().slice(0, 10),
                        is_public: true,
                      })
                    : setEditDoc({
                        title: '',
                        description: '',
                        category: 'Organisational Guidelines',
                        file_url: '',
                        file_size_label: 'PDF Document',
                        version_label: 'v1.0',
                        published_date: new Date().toISOString().slice(0, 10),
                        is_public: true,
                      })
                }
                className="inline-flex items-center gap-1.5 bg-[#FFD000] text-[#111111] font-extrabold text-xs px-4 py-2.5 rounded-full"
              >
                <Plus className="w-4 h-4" />
                <span>{tab === 'reports' ? 'Upload Report' : 'Upload Document'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
          {loading ? (
            <p className="p-10 text-center text-sm text-zinc-500">Loading publications...</p>
          ) : tab === 'reports' ? (
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="py-3.5 px-4">Report Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Visibility</th>
                  <th className="py-3.5 px-4">Date</th>
                  {canEdit && <th className="py-3.5 px-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3.5 px-4 font-semibold text-[#111111]">{r.title}</td>
                    <td className="py-3.5 px-4 text-xs text-zinc-600">{r.category}</td>
                    <td className="py-3.5 px-4 text-xs font-bold">
                      {r.is_public ? 'Public' : 'Internal Only'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-zinc-500">{r.published_date}</td>
                    {canEdit && (
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => setEditReport(r)}
                          className="text-xs font-bold text-[#111111] inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Delete "${r.title}"?`)) return;
                            await adminDeleteReport(r.id);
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
                {reports.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-sm text-zinc-500">
                      No reports uploaded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="py-3.5 px-4">Document Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Version</th>
                  <th className="py-3.5 px-4">Public Access</th>
                  {canEdit && <th className="py-3.5 px-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {documents.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3.5 px-4 font-semibold text-[#111111]">{d.title}</td>
                    <td className="py-3.5 px-4 text-xs text-zinc-600">{d.category}</td>
                    <td className="py-3.5 px-4 text-xs font-mono">{d.version_label}</td>
                    <td className="py-3.5 px-4 text-xs font-bold">
                      {d.is_public ? 'Authorised Public' : 'Restricted'}
                    </td>
                    {canEdit && (
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => setEditDoc(d)}
                          className="text-xs font-bold text-[#111111] inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Delete "${d.title}"?`)) return;
                            await adminDeleteDocument(d.id);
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
                {documents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-sm text-zinc-500">
                      No documents uploaded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Report Modal */}
      {editReport && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="font-display font-black text-lg">
                {editReport.id ? 'Edit Report' : 'Upload Official Report'}
              </h3>
              <button type="button" onClick={() => setEditReport(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveReport} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                placeholder="Report Title *"
                value={editReport.title || ''}
                onChange={(e) => setEditReport({ ...editReport, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editReport.category || 'Activity Reports'}
                  onChange={(e) =>
                    setEditReport({ ...editReport, category: e.target.value as ReportCategory })
                  }
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white"
                >
                  <option value="Activity Reports">Activity Reports</option>
                  <option value="Annual Reports">Annual Reports</option>
                  <option value="Project Reports">Project Reports</option>
                  <option value="Organisational Updates">Organisational Updates</option>
                  <option value="Official Publications">Official Publications</option>
                </select>
                <input
                  type="date"
                  value={editReport.published_date || ''}
                  onChange={(e) =>
                    setEditReport({ ...editReport, published_date: e.target.value })
                  }
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  placeholder="PDF File URL *"
                  value={editReport.file_url || ''}
                  onChange={(e) => setEditReport({ ...editReport, file_url: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                />
                <label className="bg-zinc-100 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? '...' : 'Upload PDF'}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePdfUpload(f, 'report');
                    }}
                  />
                </label>
              </div>
              <textarea
                rows={3}
                required
                placeholder="Description *"
                value={editReport.description || ''}
                onChange={(e) => setEditReport({ ...editReport, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />
              <label className="inline-flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={Boolean(editReport.is_public)}
                  onChange={(e) => setEditReport({ ...editReport, is_public: e.target.checked })}
                />
                <span>Authorised for public viewing and download</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditReport(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full text-xs font-extrabold bg-[#FFD000] text-[#111111]"
                >
                  {saving ? 'Saving...' : 'Save Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Modal */}
      {editDoc && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="font-display font-black text-lg">
                {editDoc.id ? 'Edit Document' : 'Upload Resource Document'}
              </h3>
              <button type="button" onClick={() => setEditDoc(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveDocument} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                placeholder="Document Title *"
                value={editDoc.title || ''}
                onChange={(e) => setEditDoc({ ...editDoc, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editDoc.category || 'Organisational Guidelines'}
                  onChange={(e) =>
                    setEditDoc({ ...editDoc, category: e.target.value as DocumentCategory })
                  }
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white"
                >
                  <option value="Organisational Guidelines">Organisational Guidelines</option>
                  <option value="Resolutions">Resolutions</option>
                  <option value="Policies">Policies</option>
                  <option value="Official Resources">Official Resources</option>
                  <option value="Downloadable Forms">Downloadable Forms</option>
                </select>
                <input
                  type="text"
                  placeholder="Version (e.g. v1.0)"
                  value={editDoc.version_label || ''}
                  onChange={(e) => setEditDoc({ ...editDoc, version_label: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  placeholder="PDF File URL *"
                  value={editDoc.file_url || ''}
                  onChange={(e) => setEditDoc({ ...editDoc, file_url: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                />
                <label className="bg-zinc-100 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? '...' : 'Upload PDF'}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePdfUpload(f, 'document');
                    }}
                  />
                </label>
              </div>
              <textarea
                rows={3}
                required
                placeholder="Description *"
                value={editDoc.description || ''}
                onChange={(e) => setEditDoc({ ...editDoc, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
              />
              <label className="inline-flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={Boolean(editDoc.is_public)}
                  onChange={(e) => setEditDoc({ ...editDoc, is_public: e.target.checked })}
                />
                <span>Authorised for public resource centre</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditDoc(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full text-xs font-extrabold bg-[#FFD000] text-[#111111]"
                >
                  {saving ? 'Saving...' : 'Save Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
