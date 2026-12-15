'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Briefcase,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Star,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { ApplicationDetailDrawer } from '@/components/admin/career/application-detail-drawer';
import { JobOpeningDetailModal } from '@/components/admin/career/job-opening-detail-modal';
import { JobOpeningFormDrawer } from '@/components/admin/career/job-opening-form-drawer';
import { AdminRowsSkeleton } from '@/components/admin/ui/admin-skeletons';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import {
  useAdminJobApplications,
  useAdminJobOpenings,
  useCareerMutations,
} from '@/hooks/useCareers';
import {
  APPLICATION_STATUS_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  type AdminJobApplication,
  type AdminJobOpening,
  type ApplicationStatus,
} from '@/types/career.types';
import { cn } from '@/lib/utils';

type WorkspaceTab = 'jobs' | 'applications';
type JobVisibilityFilter = 'ALL' | 'PUBLISHED' | 'DRAFT' | 'FEATURED';

const STATUS_BADGE_CLASS: Record<ApplicationStatus, string> = {
  new: 'border-[#146736]/30 bg-[#146736]/12 text-[#146736] dark:border-[#2EB04B]/35 dark:bg-[#2EB04B]/18 dark:text-[#6EE7A8]',
  under_review:
    'border-[#C9A45C]/35 bg-[#C9A45C]/15 text-[#7B5B17] dark:border-[#E5C158]/35 dark:bg-[#E5C158]/15 dark:text-[#F3D78F]',
  interview:
    'border-sky-600/35 bg-sky-600/12 text-sky-800 dark:border-sky-400/35 dark:bg-sky-400/15 dark:text-sky-300',
  confirmed:
    'border-emerald-600/35 bg-emerald-600/15 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-400/15 dark:text-emerald-300',
  rejected:
    'border-[#C2242B]/35 bg-[#C2242B]/12 text-[#C2242B] dark:border-red-400/35 dark:bg-red-500/15 dark:text-red-300',
};

const STATUS_LABEL_MAP: Record<ApplicationStatus, string> = {
  new: 'New',
  under_review: 'Under Review',
  interview: 'Interview',
  confirmed: 'Confirmed',
  rejected: 'Rejected',
};

export function CareersManager() {
  const [activeTab, setActiveTab] = React.useState<WorkspaceTab>('jobs');

  // Job Openings state
  const [jobSearchInput, setJobSearchInput] = React.useState('');
  const [jobSearch, setJobSearch] = React.useState('');
  const [jobVisibility, setJobVisibility] =
    React.useState<JobVisibilityFilter>('ALL');
  const [jobTypeFilter, setJobTypeFilter] = React.useState('');
  const [jobLocationFilter, setJobLocationFilter] = React.useState('');
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [viewingJob, setViewingJob] = React.useState<AdminJobOpening | null>(
    null
  );
  const [editingJob, setEditingJob] = React.useState<AdminJobOpening | null>(
    null
  );
  const [deletingJob, setDeletingJob] = React.useState<AdminJobOpening | null>(
    null
  );

  // Applications state
  const [appSearchInput, setAppSearchInput] = React.useState('');
  const [appSearch, setAppSearch] = React.useState('');
  const [appStatusFilter, setAppStatusFilter] = React.useState<string>('');
  const [appJobFilter, setAppJobFilter] = React.useState<string>('');
  const [inspectingApp, setInspectingApp] =
    React.useState<AdminJobApplication | null>(null);
  const [deletingApp, setDeletingApp] =
    React.useState<AdminJobApplication | null>(null);

  React.useEffect(() => {
    const t = setTimeout(() => setJobSearch(jobSearchInput.trim()), 250);
    return () => clearTimeout(t);
  }, [jobSearchInput]);

  React.useEffect(() => {
    const t = setTimeout(() => setAppSearch(appSearchInput.trim()), 250);
    return () => clearTimeout(t);
  }, [appSearchInput]);

  const {
    data: jobsData,
    isLoading: jobsLoading,
    isError: jobsError,
    refetch: refetchJobs,
  } = useAdminJobOpenings({
    search: jobSearch || undefined,
    location: jobLocationFilter || undefined,
    employment_type: jobTypeFilter || undefined,
    is_published:
      jobVisibility === 'PUBLISHED'
        ? true
        : jobVisibility === 'DRAFT'
          ? false
          : undefined,
    is_featured: jobVisibility === 'FEATURED' ? true : undefined,
  });

  // Unfiltered full job list for dynamic Role & Location dropdowns (sorted newest first)
  const { data: allJobsData } = useAdminJobOpenings({ page_size: 200 });

  const {
    data: appsData,
    isLoading: appsLoading,
    isError: appsError,
    refetch: refetchApps,
  } = useAdminJobApplications({
    search: appSearch || undefined,
    status: (appStatusFilter as ApplicationStatus) || undefined,
    job: appJobFilter ? Number(appJobFilter) : undefined,
  });

  const { data: newAppsCountData } = useAdminJobApplications({
    status: 'new',
    page_size: 1,
  });

  const { toggleJob, deleteJob, deleteApplication } = useCareerMutations();

  const jobs = React.useMemo(
    () => jobsData?.results ?? [],
    [jobsData?.results]
  );
  const totalJobs = jobsData?.count ?? 0;
  const dynamicJobRoleOptions = React.useMemo(() => {
    const source = allJobsData?.results ?? jobs;
    const sorted = [...source].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime() ||
        b.id - a.id
    );
    return sorted.map((j) => ({
      value: String(j.id),
      label: j.title,
    }));
  }, [allJobsData?.results, jobs]);

  const dynamicLocationOptions = React.useMemo(() => {
    const source = allJobsData?.results ?? jobs;
    const unique = Array.from(
      new Set(source.map((j) => j.location.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));
    return unique.map((loc) => ({ value: loc, label: loc }));
  }, [allJobsData?.results, jobs]);
  const applications = React.useMemo(
    () => appsData?.results ?? [],
    [appsData?.results]
  );
  const totalApps = appsData?.count ?? 0;
  const newAppsCount = newAppsCountData?.count ?? 0;

  const handleExportApplicationsCsv = () => {
    if (applications.length === 0) return;

    const escapeCell = (raw: string | number | null | undefined): string => {
      const str = String(raw ?? '');
      const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const headers = [
      'Reference Code',
      'Candidate Name',
      'Email',
      'Phone',
      'Job Role',
      'Location',
      'Experience',
      'Notice Period',
      'Status',
      'Cover Letter',
      'CV File',
      'Submitted At',
    ];

    const rows = applications.map((app) => [
      app.reference_code,
      app.full_name,
      app.email,
      app.phone,
      app.job_title_snapshot,
      app.current_location,
      app.years_of_experience,
      app.notice_period,
      STATUS_LABEL_MAP[app.status] ?? app.status,
      app.cover_letter,
      app.cv_original_name,
      new Date(app.created_at).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    ]);

    const csv =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((cell) => escapeCell(cell)).join(','))
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `takhlees-career-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const nextDisplayOrder =
    jobs.length > 0
      ? Math.max(...jobs.map((j) => j.display_order || 1)) + 1
      : totalJobs + 1;

  const activeInspectingApp = React.useMemo(() => {
    if (!inspectingApp) return null;
    return applications.find((a) => a.id === inspectingApp.id) ?? inspectingApp;
  }, [applications, inspectingApp]);

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Header & Workspace Tabs */}
      <div className="admin-glass-surface rounded-[26px] border border-[#C9A45C]/35 p-5 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.18)] sm:p-6 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-[#141A15] sm:text-[28px] dark:text-[#F5F1E8]">
              Careers &amp; Recruitment
            </h2>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Publish UAE job openings on /ae/career and review candidate
              applications with CV downloads.
            </p>
          </div>

          {activeTab === 'jobs' ? (
            <button
              type="button"
              onClick={() => {
                setEditingJob(null);
                setDrawerOpen(true);
              }}
              className="admin-liquid-btn-emerald inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Post New Opening</span>
            </button>
          ) : null}
        </div>

        {/* Dual Workspace Tabs */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A45C]/20 pt-4 dark:border-white/[0.08]">
          <div
            role="tablist"
            aria-label="Careers workspace sections"
            className="inline-flex rounded-full border border-[#C9A45C]/30 bg-white/70 p-1 dark:border-white/15 dark:bg-white/[0.04]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'jobs'}
              onClick={() => setActiveTab('jobs')}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold transition',
                activeTab === 'jobs'
                  ? 'bg-[#146736] text-white shadow-sm'
                  : 'text-[#3F4D44] hover:text-[#146736] dark:text-[#B3C0B7]'
              )}
            >
              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Job Openings ({totalJobs})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'applications'}
              onClick={() => setActiveTab('applications')}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold transition',
                activeTab === 'applications'
                  ? 'bg-[#146736] text-white shadow-sm'
                  : 'text-[#3F4D44] hover:text-[#146736] dark:text-[#B3C0B7]'
              )}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Applications ({totalApps})</span>
              {newAppsCount > 0 ? (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
                    activeTab === 'applications'
                      ? 'bg-white/25 text-white'
                      : 'bg-[#C2242B] text-white'
                  )}
                >
                  {newAppsCount} new
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        {activeTab === 'jobs' ? (
          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-[260px] sm:flex-initial">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B786F]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={jobSearchInput}
                  onChange={(e) => setJobSearchInput(e.target.value)}
                  placeholder="Search roles, department..."
                  aria-label="Search job openings"
                  className="h-9.5 w-full rounded-full border border-[#C9A45C]/30 bg-white/80 py-2 pl-10 pr-4 text-[13px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F4F1EA]"
                />
              </div>

              <div className="w-44">
                <LiquidSelect
                  value={jobTypeFilter}
                  onChange={setJobTypeFilter}
                  options={[
                    { value: '', label: 'All Types' },
                    ...EMPLOYMENT_TYPE_OPTIONS,
                  ]}
                  ariaLabel="Filter by employment type"
                />
              </div>

              <div className="w-48">
                <LiquidSelect
                  value={jobLocationFilter}
                  onChange={setJobLocationFilter}
                  options={[
                    { value: '', label: 'All Locations' },
                    ...dynamicLocationOptions,
                  ]}
                  ariaLabel="Filter by work location"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#C9A45C]/25 bg-white/60 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'PUBLISHED', label: 'Published' },
                  { id: 'DRAFT', label: 'Drafts' },
                  { id: 'FEATURED', label: 'Featured' },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setJobVisibility(pill.id)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[12px] font-semibold transition',
                    jobVisibility === pill.id
                      ? 'bg-[#146736] text-white'
                      : 'text-[#3F4D44] hover:text-[#146736] dark:text-[#B3C0B7]'
                  )}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-[280px] sm:flex-initial">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B786F]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={appSearchInput}
                  onChange={(e) => setAppSearchInput(e.target.value)}
                  placeholder="Search name, email, ref code..."
                  aria-label="Search candidate applications"
                  className="h-9.5 w-full rounded-full border border-[#C9A45C]/30 bg-white/80 py-2 pl-10 pr-4 text-[13px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F4F1EA]"
                />
              </div>

              <div className="w-44">
                <LiquidSelect
                  value={appStatusFilter}
                  onChange={setAppStatusFilter}
                  options={[
                    { value: '', label: 'All Statuses' },
                    ...APPLICATION_STATUS_OPTIONS,
                  ]}
                  ariaLabel="Filter by application status"
                />
              </div>

              <div className="w-56">
                <LiquidSelect
                  value={appJobFilter}
                  onChange={setAppJobFilter}
                  options={[
                    { value: '', label: 'All Job Roles' },
                    ...dynamicJobRoleOptions,
                  ]}
                  ariaLabel="Filter by job role"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportApplicationsCsv}
              disabled={applications.length === 0}
              className="admin-liquid-btn-glass inline-flex h-9.5 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-semibold text-[#146736] disabled:cursor-not-allowed disabled:opacity-45 dark:text-[#6EE7A8]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'jobs' ? (
        jobsLoading ? (
          <AdminRowsSkeleton count={5} />
        ) : jobsError ? (
          <div className="admin-glass-surface rounded-[24px] border border-[#C2242B]/25 p-8 text-center">
            <p className="text-[14px] font-semibold text-[#C2242B]">
              Unable to load job openings.
            </p>
            <button
              type="button"
              onClick={() => refetchJobs()}
              className="mt-3 rounded-full border border-[#146736]/30 px-4 py-1.5 text-[12.5px] font-semibold text-[#146736]"
            >
              Retry
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="admin-glass-surface rounded-[24px] border border-[#C9A45C]/30 p-10 text-center">
            <Briefcase
              className="mx-auto h-9 w-9 text-[#146736]/70"
              aria-hidden="true"
            />
            <h3 className="mt-3 font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              No job openings match your filters
            </h3>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Create a new opening to display it live on /ae/career.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="admin-glass-surface flex flex-col gap-4 rounded-[22px] border border-[#C9A45C]/28 p-4 transition hover:border-[#146736]/40 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-white/10"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-[17px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                      {job.title}
                    </h3>
                    {job.is_published ? (
                      <span className="rounded-full border border-[#146736]/25 bg-[#146736]/12 px-2.5 py-0.5 text-[10.5px] font-bold text-[#146736] dark:text-[#6EE7A8]">
                        Live
                      </span>
                    ) : (
                      <span className="rounded-full border border-neutral-400/30 bg-neutral-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-neutral-600 dark:text-[#98A69C]">
                        Draft
                      </span>
                    )}
                    {job.is_featured ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A45C]/35 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[10.5px] font-bold text-[#7B5B17] dark:text-[#F3D78F]">
                        <Star className="h-2.5 w-2.5 fill-current" />
                        Featured
                      </span>
                    ) : null}
                    {job.is_new ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
                        <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                        New
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-[#55635A] dark:text-[#98A69C]">
                    <span>{job.department}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {job.location}
                    </span>
                    <span>{job.employment_type_label || job.employment_type}</span>
                    {job.experience_requirements ? (
                      <span>{job.experience_requirements}</span>
                    ) : null}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      toggleJob.mutate({
                        id: job.id,
                        patch: { is_published: !job.is_published },
                      })
                    }
                    className={cn(
                      'h-9 rounded-full border px-3 text-[12px] font-semibold transition',
                      job.is_published
                        ? 'border-[#146736]/25 bg-[#146736]/10 text-[#146736] dark:text-[#6EE7A8]'
                        : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#C5D0C9]'
                    )}
                  >
                    {job.is_published ? 'Unpublish' : 'Publish'}
                  </button>

                  <a
                    href={`/ae/career/${job.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${job.title} live`}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A45C]/25 bg-white/80 text-[#3F4D44] transition hover:border-[#146736]/50 hover:text-[#146736] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#C5D0C9]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setViewingJob(job)}
                    aria-label={`View ${job.title} details`}
                    className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] hover:text-[#146736] dark:text-[#B8C4BC] dark:hover:text-[#6EE7A8]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingJob(job);
                      setDrawerOpen(true);
                    }}
                    aria-label={`Edit ${job.title}`}
                    className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingJob(job)}
                    aria-label={`Delete ${job.title}`}
                    className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : appsLoading ? (
        <AdminRowsSkeleton count={5} />
      ) : appsError ? (
        <div className="admin-glass-surface rounded-[24px] border border-[#C2242B]/25 p-8 text-center">
          <p className="text-[14px] font-semibold text-[#C2242B]">
            Unable to load candidate applications.
          </p>
          <button
            type="button"
            onClick={() => refetchApps()}
            className="mt-3 rounded-full border border-[#146736]/30 px-4 py-1.5 text-[12.5px] font-semibold text-[#146736]"
          >
            Retry
          </button>
        </div>
      ) : applications.length === 0 ? (
        <div className="admin-glass-surface rounded-[24px] border border-[#C9A45C]/30 p-10 text-center">
          <FileText
            className="mx-auto h-9 w-9 text-[#146736]/70"
            aria-hidden="true"
          />
          <h3 className="mt-3 font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
            No applications found
          </h3>
          <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
            Candidate submissions from /ae/career/[slug] appear here
            automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div
              key={app.id}
              className="admin-glass-surface flex flex-col gap-4 rounded-[22px] border border-[#C9A45C]/28 p-4 transition hover:border-[#146736]/40 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-white/10"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#C9A45C]/30 bg-white/80 px-2.5 py-0.5 text-[10.5px] font-bold tracking-[0.1em] text-[#55635A] dark:border-white/15 dark:bg-white/[0.06] dark:text-[#C5D0C9]">
                    {app.reference_code}
                  </span>
                  <h3 className="font-serif text-[16.5px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                    {app.full_name}
                  </h3>
                  <span
                    className={cn(
                      'rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider',
                      STATUS_BADGE_CLASS[app.status] ??
                        STATUS_BADGE_CLASS.new
                    )}
                  >
                    {STATUS_LABEL_MAP[app.status] ?? app.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-[#55635A] dark:text-[#98A69C]">
                  <span className="font-semibold text-[#146736] dark:text-[#6EE7A8]">
                    {app.job_title_snapshot}
                  </span>
                  <span>{app.email}</span>
                  <span>{app.current_location}</span>
                  <span>{new Date(app.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInspectingApp(app)}
                  className="admin-liquid-btn-emerald inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[12px] font-semibold"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Review &amp; CV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingApp(app)}
                  aria-label={`Delete application from ${app.full_name}`}
                  className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Job Drawer */}
      <JobOpeningFormDrawer
        open={drawerOpen}
        job={editingJob}
        nextDisplayOrder={nextDisplayOrder}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Full Job Opening Details Modal */}
      <JobOpeningDetailModal
        job={viewingJob}
        onClose={() => setViewingJob(null)}
        onEdit={(job) => {
          setEditingJob(job);
          setDrawerOpen(true);
        }}
      />

      {/* Candidate Application Detail & CV Drawer */}
      <ApplicationDetailDrawer
        application={activeInspectingApp}
        onClose={() => setInspectingApp(null)}
      />

      {/* Delete Job Modal */}
      {deletingJob && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !deleteJob.isPending && setDeletingJob(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete Job Opening?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Permanently remove <strong>{deletingJob.title}</strong> and
                  its associated applications? This action cannot be undone.
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deleteJob.isPending}
                    onClick={() => setDeletingJob(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteJob.isPending}
                    onClick={async () => {
                      await deleteJob.mutateAsync(deletingJob.id);
                      setDeletingJob(null);
                    }}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deleteJob.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}

      {/* Delete Application Modal */}
      {deletingApp && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() =>
                  !deleteApplication.isPending && setDeletingApp(null)
                }
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Remove Application?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Delete application <strong>{deletingApp.reference_code}</strong>{' '}
                  from <strong>{deletingApp.full_name}</strong>?
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deleteApplication.isPending}
                    onClick={() => setDeletingApp(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteApplication.isPending}
                    onClick={async () => {
                      await deleteApplication.mutateAsync(deletingApp.id);
                      setDeletingApp(null);
                    }}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deleteApplication.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </section>
  );
}
