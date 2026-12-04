import React, { useEffect, useMemo, useState } from 'react';
import { Download, Eye, Search, ShieldAlert, X } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta';
import {
  adminFetchContactMessages,
  adminFetchMemberships,
  adminUpdateContactStatus,
  adminUpdateMembershipStatus,
  logAdminAction,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { ContactMessage, MembershipRegistration } from '../../types/database';

export const PortalMembershipsPage: React.FC = () => {
  const { adminProfile, hasRole } = useAuth();
  const { showToast } = useToast();
  const canAccessMembers = hasRole(['super_admin', 'coordinator']);

  const [tab, setTab] = useState<'members' | 'inquiries'>(
    canAccessMembers ? 'members' : 'inquiries'
  );
  const [members, setMembers] = useState<MembershipRegistration[]>([]);
  const [inquiries, setInquiries] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedMember, setSelectedMember] = useState<MembershipRegistration | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [memRes, inqRes] = await Promise.all([
        canAccessMembers ? adminFetchMemberships() : Promise.resolve([]),
        adminFetchContactMessages(),
      ]);
      setMembers(memRes);
      setInquiries(inqRes);
    } catch (err) {
      showToast('error', 'Load Error', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      if (regionFilter !== 'All' && m.region !== regionFilter) return false;
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${m.full_name} ${m.email} ${m.phone} ${m.district} ${m.region}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [members, regionFilter, statusFilter, query]);

  const handleStatusChange = async (
    member: MembershipRegistration,
    nextStatus: MembershipRegistration['status']
  ) => {
    if (!adminProfile) return;
    try {
      await adminUpdateMembershipStatus(member.id, nextStatus);
      await logAdminAction(
        adminProfile.id,
        adminProfile.email,
        `Marked Member ${nextStatus}`,
        'membership_registrations',
        member.email
      );
      showToast('success', 'Status Updated', `${member.full_name} marked as ${nextStatus}.`);
      load();
    } catch (err) {
      showToast('error', 'Update Failed', err instanceof Error ? err.message : undefined);
    }
  };

  const exportCsv = () => {
    if (filteredMembers.length === 0) return;
    const headers = [
      'Full Name',
      'Email',
      'Phone',
      'Region',
      'District',
      'Category',
      'Areas of Interest',
      'Status',
      'Registered At',
    ];
    const rows = filteredMembers.map((m) => [
      m.full_name,
      m.email,
      m.phone,
      m.region,
      m.district,
      m.participation_type,
      m.areas_of_interest.join('; '),
      m.status,
      m.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `genz-for-mk-memberships-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageMeta title="Membership & Inquiries Management" />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-black text-2xl text-[#111111]">
              Membership &amp; Secretariat Inquiries
            </h2>
            <p className="text-sm text-zinc-600">
              Confidential records protected by Row Level Security. Handle strictly per privacy
              guidelines.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white border border-zinc-200 rounded-full p-1 inline-flex">
              {canAccessMembers && (
                <button
                  type="button"
                  onClick={() => setTab('members')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                    tab === 'members' ? 'bg-[#111111] text-[#FFD000]' : 'text-zinc-700'
                  }`}
                >
                  Members ({members.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setTab('inquiries')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                  tab === 'inquiries' ? 'bg-[#111111] text-[#FFD000]' : 'text-zinc-700'
                }`}
              >
                Inquiries ({inquiries.length})
              </button>
            </div>

            {tab === 'members' && canAccessMembers && filteredMembers.length > 0 && (
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex items-center gap-1.5 bg-[#FFD000] text-[#111111] font-extrabold text-xs px-4 py-2.5 rounded-full"
              >
                <Download className="w-4 h-4" />
                <span>Export Authorised CSV</span>
              </button>
            )}
          </div>
        </div>

        {tab === 'members' ? (
          !canAccessMembers ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex items-center gap-3 text-sm">
              <ShieldAlert className="w-5 h-5 text-amber-700" />
              <span>
                Only <strong>super_admin</strong> and <strong>coordinator</strong> roles have
                authorisation to inspect confidential membership records.
              </span>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-2xl border border-zinc-200 p-4 flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search member name, email, phone, or district..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>
                <select
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-zinc-300 text-xs font-bold bg-white"
                >
                  <option value="All">All Regions</option>
                  <option value="Central">Central</option>
                  <option value="Eastern">Eastern</option>
                  <option value="Northern">Northern</option>
                  <option value="Western">Western</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-zinc-300 text-xs font-bold bg-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
                {loading ? (
                  <p className="p-10 text-center text-sm text-zinc-500">Loading registrations...</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                        <tr>
                          <th className="py-3.5 px-4">Member</th>
                          <th className="py-3.5 px-4">Region &amp; District</th>
                          <th className="py-3.5 px-4">Category</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right">Manage</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {filteredMembers.map((m) => (
                          <tr key={m.id}>
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-[#111111]">{m.full_name}</p>
                              <p className="text-xs text-zinc-500">
                                {m.email} • {m.phone}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-zinc-700">
                              {m.region} • {m.district}
                            </td>
                            <td className="py-3.5 px-4 text-xs capitalize">
                              {m.participation_type.replace('_', ' ')}
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                value={m.status}
                                onChange={(e) =>
                                  handleStatusChange(
                                    m,
                                    e.target.value as MembershipRegistration['status']
                                  )
                                }
                                className="text-xs font-bold border border-zinc-300 rounded-lg px-2 py-1 bg-white"
                              >
                                <option value="pending">Pending</option>
                                <option value="verified">Verified</option>
                                <option value="archived">Archived</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedMember(m)}
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:text-amber-700"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Inspect</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredMembers.length === 0 && (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-sm text-zinc-500">
                              No membership registrations match your filter.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )
        ) : (
          /* Contact Inquiries Table */
          <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="py-3.5 px-4">Sender</th>
                    <th className="py-3.5 px-4">Subject &amp; Message</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="py-3.5 px-4 align-top">
                        <p className="font-bold text-[#111111]">{inq.full_name}</p>
                        <p className="text-xs text-zinc-500">{inq.email}</p>
                        {inq.phone && <p className="text-xs text-zinc-500">{inq.phone}</p>}
                      </td>
                      <td className="py-3.5 px-4 max-w-md">
                        <p className="font-semibold text-xs text-amber-800">{inq.subject}</p>
                        <p className="text-xs text-zinc-700 mt-1 whitespace-pre-line">
                          {inq.message}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <select
                          value={inq.status}
                          onChange={async (e) => {
                            await adminUpdateContactStatus(
                              inq.id,
                              e.target.value as ContactMessage['status']
                            );
                            load();
                          }}
                          className="text-xs font-bold border border-zinc-300 rounded-lg px-2 py-1 bg-white"
                        >
                          <option value="unread">Unread</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="archived">Archived</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-500 align-top">
                        {new Date(inq.created_at).toLocaleDateString('en-GB')}
                      </td>
                    </tr>
                  ))}
                  {inquiries.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-sm text-zinc-500">
                        No contact messages received yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Member Detail Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="font-display font-black text-lg text-[#111111]">
                Registration Record
              </h3>
              <button type="button" onClick={() => setSelectedMember(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm text-zinc-700">
              <p>
                <strong>Full Name:</strong> {selectedMember.full_name}
              </p>
              <p>
                <strong>Email:</strong> {selectedMember.email}
              </p>
              <p>
                <strong>Telephone:</strong> {selectedMember.phone}
              </p>
              <p>
                <strong>Region &amp; District:</strong> {selectedMember.region} —{' '}
                {selectedMember.district}
              </p>
              <p>
                <strong>Participation Type:</strong> {selectedMember.participation_type}
              </p>
              <p>
                <strong>Areas of Interest:</strong>{' '}
                {selectedMember.areas_of_interest.join(', ') || 'None specified'}
              </p>
              {selectedMember.notes && (
                <p>
                  <strong>Notes:</strong> {selectedMember.notes}
                </p>
              )}
              <p className="text-xs text-zinc-500 pt-2">
                Consent Granted: Yes • Submitted{' '}
                {new Date(selectedMember.created_at).toLocaleString('en-GB')}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
