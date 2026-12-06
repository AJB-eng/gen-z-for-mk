import React, { useEffect, useState } from 'react';
import { KeyRound, Plus, ShieldCheck } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta';
import { PasswordInput } from '../../components/PasswordInput';
import {
  adminFetchAdminUsers,
  adminRegisterAdminProfileRecord,
  adminUpdateUserRole,
  logAdminAction,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { AdminProfile, AdminRole } from '../../types/database';

export const PortalUsersPage: React.FC = () => {
  const { adminProfile, hasRole, updatePassword } = useAuth();
  const { showToast } = useToast();
  const isSuperAdmin = hasRole(['super_admin']);

  const [users, setUsers] = useState<AdminProfile[]>([]);
  const [loading, setLoading] = useState(isSuperAdmin);

  // New executive linkage form
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<AdminRole>('editor');

  // Password change state
  const [newPassword, setNewPassword] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);

  const loadUsers = async () => {
    if (!isSuperAdmin) return;
    setLoading(true);
    try {
      setUsers(await adminFetchAdminUsers());
    } catch (err) {
      showToast('error', 'Failed to load admin users', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [isSuperAdmin]);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminProfile) return;
    if (!uid.trim() || !email.trim() || !fullName.trim()) {
      showToast('error', 'Validation Error', 'Auth UID, email, and full name are required.');
      return;
    }
    try {
      await adminRegisterAdminProfileRecord({
        id: uid,
        email,
        full_name: fullName,
        role,
      });
      await logAdminAction(
        adminProfile.id,
        adminProfile.email,
        `Granted ${role} Access`,
        'admin_profiles',
        email
      );
      showToast('success', 'Executive Role Assigned', `${email} added as ${role}.`);
      setUid('');
      setEmail('');
      setFullName('');
      loadUsers();
    } catch (err) {
      showToast('error', 'Failed to add executive', err instanceof Error ? err.message : undefined);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast('error', 'Weak Password', 'Password must be at least 8 characters.');
      return;
    }
    setChangingPwd(true);
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      showToast('success', 'Password Updated', 'Your administrator password has been updated.');
    } catch (err) {
      showToast('error', 'Update Failed', err instanceof Error ? err.message : undefined);
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <>
      <PageMeta title="Users & Role Permissions" />

      <div className="space-y-8">
        <div>
          <h2 className="font-display font-black text-2xl text-[#111111]">
            Administrator Accounts &amp; Role-Based Permissions
          </h2>
          <p className="text-sm text-zinc-600">
            Server-side Row Level Security (RLS) enforces role access across every PostgreSQL table
            and storage bucket.
          </p>
        </div>

        {/* Role Matrix Reference */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              role: 'super_admin',
              desc: 'Full governance control: user roles, content publishing, leadership, memberships, and audit logs.',
            },
            {
              role: 'editor',
              desc: 'Publishes and manages news, announcements, activities, events, reports, documents, and leadership.',
            },
            {
              role: 'coordinator',
              desc: 'Manages events, activities, leadership chapters, and verifies membership & event registrations.',
            },
            {
              role: 'viewer',
              desc: 'Read-only access to executive dashboard counts, audit history, and general inquiries.',
            },
          ].map((item) => (
            <div key={item.role} className="bg-white rounded-2xl border border-zinc-200 p-5">
              <div className="flex items-center gap-2 text-[#111111]">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                <span className="font-mono font-bold text-xs uppercase">{item.role}</span>
              </div>
              <p className="text-xs text-zinc-600 mt-2 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Super Admin Management Table */}
        {isSuperAdmin && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
              <div className="p-4 border-b border-zinc-200 font-display font-bold text-sm">
                Authorised Executive Accounts
              </div>
              {loading ? (
                <p className="p-8 text-center text-sm text-zinc-500">Loading users...</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                      <tr>
                        <th className="py-3 px-4">Administrator</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="py-3 px-4">
                            <p className="font-bold text-[#111111]">{u.full_name}</p>
                            <p className="text-xs text-zinc-500">{u.email}</p>
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={u.role}
                              disabled={u.id === adminProfile?.id}
                              onChange={async (e) => {
                                await adminUpdateUserRole(u.id, {
                                  role: e.target.value as AdminRole,
                                });
                                loadUsers();
                              }}
                              className="text-xs font-bold border border-zinc-300 rounded-lg px-2 py-1 bg-white"
                            >
                              <option value="super_admin">super_admin</option>
                              <option value="editor">editor</option>
                              <option value="coordinator">coordinator</option>
                              <option value="viewer">viewer</option>
                            </select>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              disabled={u.id === adminProfile?.id}
                              onClick={async () => {
                                await adminUpdateUserRole(u.id, { is_active: !u.is_active });
                                loadUsers();
                              }}
                              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                                u.is_active
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {u.is_active ? 'Active' : 'Suspended'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs">
              <h3 className="font-display font-bold text-base text-[#111111] flex items-center gap-2">
                <Plus className="w-4 h-4" />
                <span>Authorise Invited User</span>
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Invite the executive in Supabase Authentication first, then register their Auth User
                UUID below.
              </p>
              <form onSubmit={handleAddAdmin} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Supabase Auth User UUID *"
                  value={uid}
                  onChange={(e) => setUid(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs font-mono"
                />
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs"
                />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as AdminRole)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs bg-white font-bold"
                >
                  <option value="editor">editor</option>
                  <option value="coordinator">coordinator</option>
                  <option value="viewer">viewer</option>
                  <option value="super_admin">super_admin</option>
                </select>
                <button
                  type="submit"
                  className="w-full bg-[#FFD000] text-[#111111] font-extrabold text-xs py-2.5 rounded-full"
                >
                  Grant Executive Role
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Own Account Password Update */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 max-w-lg shadow-xs">
          <h3 className="font-display font-bold text-base text-[#111111] flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-700" />
            <span>Update Your Password</span>
          </h3>
          <form onSubmit={handlePasswordChange} className="mt-4 flex flex-col sm:flex-row gap-3">
            <PasswordInput
              autoComplete="new-password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min. 8 characters)"
              wrapperClassName="flex-1"
              className="py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
            />
            <button
              type="submit"
              disabled={changingPwd}
              className="bg-[#111111] text-[#FFD000] font-bold text-xs px-5 py-2.5 rounded-full shrink-0"
            >
              {changingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};
