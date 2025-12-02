"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";

import { PkpTabs, PkpTabsList, PkpTabsTrigger, PkpTabsContent } from "@/components/ui/pkp-tabs";
import { SubmissionTable } from "@/features/editor/components/submission-table";
import { useAuth } from "@/contexts/AuthContext";
import type { EditorDashboardStats, SubmissionSummary } from "@/features/editor/types";
import { useI18n } from "@/contexts/I18nContext";

type FetchResult<T> = { ok: boolean; error?: string;[key: string]: any } & T;

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: "include" });
  const json = (await res.json()) as FetchResult<T>;
  if (!res.ok || !json?.ok) {
    const errorMessage = typeof json?.error === "string" ? json.error : `Request failed ${res.status}`;
    console.error(`Fetch failed for ${url}:`, errorMessage);
    throw new Error(errorMessage);
  }
  return json as unknown as T;
}

interface ManagerDashboardSubmissionsClientProps {
  journalId?: string;
}

export function ManagerDashboardSubmissionsClient({ journalId }: ManagerDashboardSubmissionsClientProps) {
  const { user } = useAuth();
  const { t } = useI18n();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<EditorDashboardStats | null>(null);
  const [myQueue, setMyQueue] = useState<SubmissionSummary[]>([]);
  const [unassigned, setUnassigned] = useState<SubmissionSummary[]>([]);
  const [active, setActive] = useState<SubmissionSummary[]>([]);
  const [archived, setArchived] = useState<SubmissionSummary[]>([]);

  const isManagerOrAdmin = useMemo(
    () => user?.roles?.some((r) => r.role_path === "admin" || r.role_path === "manager") ?? false,
    [user],
  );

  // Load stats + submissions (mirrors OJS dashboard/index.tpl queues)
  useEffect(() => {
    let activeRequest = true;
    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        // Construct URLs with journalId if present
        const statsUrl = journalId ? `/api/editor/dashboard?journalId=${journalId}` : "/api/editor/dashboard";
        const myUrl = journalId ? `/api/editor/submissions?queue=my&journalId=${journalId}` : "/api/editor/submissions?queue=my";
        const unassignedUrl = journalId ? `/api/editor/submissions?queue=unassigned&journalId=${journalId}` : "/api/editor/submissions?queue=unassigned";
        const allUrl = journalId ? `/api/editor/submissions?queue=all&journalId=${journalId}` : "/api/editor/submissions?queue=all";
        const archivedUrl = journalId ? `/api/editor/submissions?queue=archived&journalId=${journalId}` : "/api/editor/submissions?queue=archived";

        const [statsRes, myRes, unassignedRes, allRes, archivedRes] = await Promise.all([
          fetchJson<{ stats: EditorDashboardStats }>(statsUrl),
          fetchJson<{ submissions: SubmissionSummary[] }>(myUrl),
          fetchJson<{ submissions: SubmissionSummary[] }>(unassignedUrl),
          fetchJson<{ submissions: SubmissionSummary[] }>(allUrl),
          fetchJson<{ submissions: SubmissionSummary[] }>(archivedUrl),
        ]);

        if (!activeRequest) return;
        setStats(statsRes.stats);
        setMyQueue(myRes.submissions);
        setUnassigned(unassignedRes.submissions);
        setActive(allRes.submissions);
        setArchived(archivedRes.submissions);
      } catch (err) {
        if (!activeRequest) return;
        console.error("Dashboard data load error:", err);
        setError(err instanceof Error ? err.message : "Failed to load submissions");
      } finally {
        if (activeRequest) {
          setLoading(false);
        }
      }
    }
    if (user) {
      loadData();
    }
    return () => {
      activeRequest = false;
    };
  }, [user, journalId]);

  // Manual tab state
  const [activeTab, setActiveTab] = useState<"myQueue" | "unassigned" | "active" | "archives">("myQueue");

  if (loading) {
    return <div className="p-8 text-center">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-600">
        <h3 className="font-bold">Error loading dashboard</h3>
        <p>{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const TabButton = ({ value, label, count, isActive }: { value: string, label: string, count: number, isActive: boolean }) => (
    <button
      onClick={() => setActiveTab(value as any)}
      style={{
        padding: '0.75rem 1.5rem',
        fontSize: '0.875rem',
        fontWeight: 'bold',
        backgroundColor: isActive ? '#ffffff' : 'transparent',
        color: isActive ? '#333333' : '#006798',
        borderTop: isActive ? '4px solid #006798' : '4px solid transparent',
        borderLeft: isActive ? '1px solid #e5e5e5' : '1px solid transparent',
        borderRight: isActive ? '1px solid #e5e5e5' : '1px solid transparent',
        borderBottom: isActive ? '1px solid #ffffff' : 'none',
        marginBottom: '-1px',
        borderTopLeftRadius: '4px',
        borderTopRightRadius: '4px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}
    >
      {label}
      {count > 0 && (
        <span
          style={{
            backgroundColor: isActive ? '#ffffff' : '#ffffff',
            border: isActive ? '1px solid rgba(0, 0, 0, 0.2)' : '1px solid rgba(0, 0, 0, 0.2)',
            color: isActive ? 'rgba(0, 0, 0, 0.54)' : '#006798',
            padding: '0 0.25rem',
            borderRadius: '50%',
            minWidth: '20px',
            height: '20px',
            fontSize: '0.75rem',
            fontWeight: 600,
            lineHeight: '1',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {count}
        </span>
      )}
    </button>
  );

  return (
    <div className="space-y-4">
      {/* Page Header: "Submissions" (OJS 3.3) */}
      <div
        className="pkp_page_header"
        style={{
          padding: "0",
          backgroundColor: "transparent",
          borderBottom: "none",
        }}
      >
        <h1
          className="app__pageHeading pkp_page_title"
          style={{
            fontSize: "1.75rem",
            fontWeight: 700,
            margin: 0,
            padding: "0.5rem 0",
            lineHeight: "2.25rem",
            color: "#002C40",
          }}
        >
          Submissions
        </h1>
      </div>

      {/* Tabs: My Queue, Unassigned, Active, Archive (mirroring dashboard/index.tpl) */}
      <div className="w-full">
        <div
          style={{
            borderBottom: "1px solid #ddd",
            background: "#f3f4f5", // bg-gray-100/50 equivalent
            paddingTop: "1rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div style={{ display: "flex" }}>
            <TabButton
              value="myQueue"
              label="My Queue"
              count={stats?.myQueue ?? 0}
              isActive={activeTab === "myQueue"}
            />

            {isManagerOrAdmin && (
              <>
                <TabButton
                  value="unassigned"
                  label="Unassigned"
                  count={stats?.unassigned ?? 0}
                  isActive={activeTab === "unassigned"}
                />
                <TabButton
                  value="active"
                  label="All Active"
                  count={stats?.allActive ?? 0}
                  isActive={activeTab === "active"}
                />
              </>
            )}

            <TabButton
              value="archives"
              label="Archives"
              count={stats?.archived ?? 0}
              isActive={activeTab === "archives"}
            />
          </div>
        </div>

        <div style={{ padding: "1.5rem 0", backgroundColor: "#eaedee" }}>
          {activeTab === "myQueue" && (
            <SubmissionTable submissions={myQueue} />
          )}

          {isManagerOrAdmin && activeTab === "unassigned" && (
            <SubmissionTable submissions={unassigned} />
          )}

          {isManagerOrAdmin && activeTab === "active" && (
            <SubmissionTable submissions={active} />
          )}

          {activeTab === "archives" && (
            <SubmissionTable submissions={archived} />
          )}
        </div>
      </div>
    </div>
  );
}
