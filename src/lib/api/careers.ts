import { siteConfig } from '@/config/site';
import {
  DEMO_JOB_OPENINGS,
  queryDemoJobOpenings,
} from '@/lib/demo/careers-demo';
import { isDemoMode } from '@/lib/demo/config';
import type {
  CareerJobsQueryParams,
  CareerJobsResponse,
  JobApplicationResponse,
  JobOpening,
} from '@/types/career.types';

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(/\/+$/, '');

const EMPTY_RESPONSE: CareerJobsResponse = {
  count: 0,
  next: null,
  previous: null,
  results: [],
  facets: {
    total_openings: 0,
    departments: [],
    locations: [],
    employment_types: [],
  },
};

function buildCareersQueryString(params: CareerJobsQueryParams = {}): string {
  const sp = new URLSearchParams();
  if (params.search && params.search.trim()) {
    sp.set('search', params.search.trim());
  }
  if (params.department && params.department.trim()) {
    sp.set('department', params.department.trim());
  }
  if (params.location && params.location.trim()) {
    sp.set('location', params.location.trim());
  }
  if (params.employment_type && params.employment_type.trim()) {
    sp.set('employment_type', params.employment_type.trim());
  }
  if (params.ordering && params.ordering.trim()) {
    sp.set('ordering', params.ordering.trim());
  }
  if (params.page && params.page > 1) {
    sp.set('page', String(params.page));
  }
  if (params.page_size && params.page_size > 0) {
    sp.set('page_size', String(params.page_size));
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export async function getPublicJobOpenings(
  params: CareerJobsQueryParams = {}
): Promise<{
  data: CareerJobsResponse;
  unavailable: boolean;
}> {
  if (isDemoMode()) {
    return { data: queryDemoJobOpenings(params), unavailable: false };
  }
  try {
    const qs = buildCareersQueryString(params);
    const res = await fetch(`${getDjangoOrigin()}/api/v1/careers/jobs/${qs}`, {
      next: { tags: ['careers'], revalidate: 300 },
    });
    if (!res.ok) {
      return { data: EMPTY_RESPONSE, unavailable: true };
    }
    const payload = (await res.json()) as CareerJobsResponse;
    return {
      data: {
        count: typeof payload.count === 'number' ? payload.count : 0,
        next: payload.next ?? null,
        previous: payload.previous ?? null,
        results: Array.isArray(payload.results) ? payload.results : [],
        facets: payload.facets ?? EMPTY_RESPONSE.facets,
      },
      unavailable: false,
    };
  } catch {
    return { data: EMPTY_RESPONSE, unavailable: true };
  }
}

export async function getPublicJobOpeningBySlug(slug: string): Promise<{
  job: JobOpening | null;
  unavailable: boolean;
}> {
  if (isDemoMode()) {
    const job = DEMO_JOB_OPENINGS.find((j) => j.slug === slug) ?? null;
    return { job, unavailable: false };
  }
  try {
    const res = await fetch(
      `${getDjangoOrigin()}/api/v1/careers/jobs/${encodeURIComponent(slug)}/`,
      {
        next: { tags: ['careers', `career-${slug}`], revalidate: 300 },
      }
    );
    if (res.status === 404) {
      return { job: null, unavailable: false };
    }
    if (!res.ok) {
      return { job: null, unavailable: true };
    }
    const job = (await res.json()) as JobOpening;
    return { job, unavailable: false };
  } catch {
    return { job: null, unavailable: true };
  }
}

export async function fetchClientJobOpenings(
  params: CareerJobsQueryParams = {},
  signal?: AbortSignal
): Promise<{
  data: CareerJobsResponse;
  unavailable: boolean;
}> {
  if (isDemoMode()) {
    return { data: queryDemoJobOpenings(params), unavailable: false };
  }
  try {
    const qs = buildCareersQueryString(params);
    const base = siteConfig.apiBaseUrl.replace(/\/+$/, '');
    const res = await fetch(`${base}/careers/jobs/${qs}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    if (!res.ok) {
      return { data: EMPTY_RESPONSE, unavailable: true };
    }
    const payload = (await res.json()) as CareerJobsResponse;
    return {
      data: {
        count: typeof payload.count === 'number' ? payload.count : 0,
        next: payload.next ?? null,
        previous: payload.previous ?? null,
        results: Array.isArray(payload.results) ? payload.results : [],
        facets: payload.facets ?? EMPTY_RESPONSE.facets,
      },
      unavailable: false,
    };
  } catch {
    return { data: EMPTY_RESPONSE, unavailable: true };
  }
}

export interface SubmitApplicationResult {
  ok: boolean;
  data?: JobApplicationResponse;
  errorMessage?: string;
  fieldErrors?: Record<string, string[]>;
}

export function submitJobApplication(
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<SubmitApplicationResult> {
  if (isDemoMode()) {
    onProgress?.(100);
    return Promise.resolve({
      ok: true,
      data: {
        id: 999,
        reference_code: 'TK-DEMO-999',
        job_id: Number(formData.get('job') || 1),
        job_title: String(formData.get('job_title') || 'Takhlees Role'),
        status: 'new',
        created_at: new Date().toISOString(),
      },
    });
  }
  return new Promise((resolve) => {
    const base = siteConfig.apiBaseUrl.replace(/\/+$/, '');
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${base}/careers/applications/`, true);
    xhr.setRequestHeader('Accept', 'application/json');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(xhr.responseText || '{}') as Record<string, unknown>;
      } catch {
        parsed = {};
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({
          ok: true,
          data: parsed as unknown as JobApplicationResponse,
        });
        return;
      }

      const rawErrors = parsed.errors as Record<string, string[]> | undefined;
      let firstMessage =
        typeof parsed.detail === 'string'
          ? parsed.detail
          : 'Unable to submit your application. Please review your details and try again.';

      if (rawErrors && typeof rawErrors === 'object') {
        const firstKey = Object.keys(rawErrors)[0];
        if (firstKey && Array.isArray(rawErrors[firstKey]) && rawErrors[firstKey][0]) {
          firstMessage = rawErrors[firstKey][0];
        }
      }

      resolve({
        ok: false,
        errorMessage: firstMessage,
        fieldErrors: rawErrors,
      });
    };

    xhr.onerror = () => {
      resolve({
        ok: false,
        errorMessage: 'Network error while uploading your application. Please try again.',
      });
    };

    xhr.send(formData);
  });
}
