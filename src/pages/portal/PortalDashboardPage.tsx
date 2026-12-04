import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Calendar,
  FileText,
  Newspaper,
  RefreshCw,
  Users,
} from 'lucide-react';
import { PageMeta } from '../../components/PageMeta';
import { fetchExecutiveDashboardOverview } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { AdminAuditLog, DashboardCounts } from '../../types/database';

export const PortalDashboardPage: React.FC = () => {
  const { adminProfile } = useAuth();
  const [counts, setCounts] = useState<DashboardCounts | null>(null);
  const [logs, setLogs] = useState<AdminAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchExecutiveDashboardOverview();
      setCounts(res.counts);
      setLogs(res.recentLogs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load executive metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const cards = [
    {
      label: 'Total Registered Members',
      value: counts?.total_members ?? 0,
      to: '/portal/memberships',
      icon: Users,
      accent: 'bg-[#FFD000] text-[#111111]',
    },
    {
      label: 'Published News Articles',
      value: counts?.published_news ?? 0,
      to: '/portal/news',
      icon: Newspaper,
      accent: 'bg-[#111111] text-[#FFD000]',
    },
    {
      label: 'Upcoming Events',
      value: counts?.upcoming_events ?? 0,
      to: '/portal/activities-events',
      icon: Calendar,
      accent: 'bg-[#FFD000] text-[#111111]',
    },
    {
      label: 'Uploaded Reports',
      value: counts?.uploaded_reports ?? 0,
      to: '/portal/publications',
      icon: FileText,
      accent: 'bg-[#111111] text-[#FFD000]',
    },
  ];

  return (
    <>
      <PageMeta title="Dashboard Overview — Executive Portal" />

      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-black text-2xl sm:text-3xl text-[#111111]">
              Executive Overview
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              Signed in as <strong>{adminProfile?.full_name}</strong> ({adminProfile?.role}).
            </p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-2 bg-white border border-zinc-300 hover:bg-zinc-50 text-[#111111] font-bold text-xs px-4 py-2.5 rounded-xl"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Metrics</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-900 rounded-xl p-4 text-sm">
            {error}
          </div>
        )}

        {/* Primary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.to}
                className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="mt-5">
                  <p className="font-display font-black text-3xl text-[#111111]">
                    {loading ? '—' : card.value.toLocaleString()}
                  </p>
                  <p className="text-xs font-bold text-zinc-500 mt-1">{card.label}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Secondary Summary + Recent Administrative Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs">
            <div className="flex items-center gap-2 pb-4 border-b border-zinc-100">
              <Activity className="w-4 h-4 text-amber-700" />
              <h3 className="font-display font-extrabold text-base text-[#111111]">
                Recent Administrative Activities
              </h3>
            </div>

            {loading ? (
              <p className="py-8 text-sm text-zinc-500 text-center">Loading activity log...</p>
            ) : logs.length === 0 ? (
              <p className="py-8 text-sm text-zinc-500 text-center">
                No administrative audit entries recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100 mt-2">
                {logs.map((log) => (
                  <li key={log.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                    <div>
                      <p className="font-bold text-[#111111]">
                        {log.action} — <span className="font-medium">{log.entity_label}</span>
                      </p>
                      <p className="text-zinc-500 mt-0.5">
                        {log.entity_type} • by {log.actor_email}
                      </p>
                    </div>
                    <span className="text-zinc-400 shrink-0">
                      {new Date(log.created_at).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#111111] text-white rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-extrabold text-lg text-[#FFD000]">
              Quick Management Shortcuts
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Manage public website sections directly with server-enforced role permissions:
            </p>
            <div className="space-y-2.5 pt-1">
              {[
                { label: 'Publish News or Official Announcement', to: '/portal/news' },
                { label: 'Schedule Event or Log Activity', to: '/portal/activities-events' },
                { label: 'Upload PDF Report or Policy Document', to: '/portal/publications' },
                { label: 'Update Leadership Directory Hierarchy', to: '/portal/leadership' },
                {
                  label: `Review Unread Inquiries (${counts?.unread_messages ?? 0})`,
                  to: '/portal/memberships',
                },
              ].map((s) => (
                <Link
                  key={s.to + s.label}
                  to={s.to}
                  className="flex items-center justify-between bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl px-4 py-3 text-xs font-bold text-white transition-colors"
                >
                  <span>{s.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#FFD000]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
