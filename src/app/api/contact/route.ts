import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDemoMode } from '@/lib/demo/config';

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(
    /\/+$/,
    ''
  );

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120, 'Name is too long.'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .max(254, 'Email address is too long.')
    .email('Please enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .min(6, 'Please enter a valid phone or WhatsApp number.')
    .max(32, 'Phone number is too long.'),
  country: z
    .string()
    .trim()
    .min(1, 'Please select a country or nationality.')
    .max(64, 'Country is too long.'),
  branchName: z.string().trim().max(120).optional(),
  branchSlug: z.string().trim().max(140).optional(),
  service: z.string().trim().max(180, 'Service name is too long.').optional(),
  message: z
    .string()
    .trim()
    .min(10, 'Please describe your requirements (at least 10 characters).')
    .max(2000, 'Message is too long.'),
});

function buildValidationErrorResponse(error: z.ZodError) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!fieldErrors[key]) fieldErrors[key] = [];
    fieldErrors[key].push(issue.message);
  }
  return NextResponse.json(
    {
      errors: fieldErrors,
      message: error.issues[0]?.message ?? 'Validation failed.',
    },
    { status: 400 }
  );
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      return buildValidationErrorResponse(parsed.error);
    }

    if (isDemoMode()) {
      return NextResponse.json(
        {
          id: 999,
          message: 'Thank you! Your enquiry has been received (Demo Preview).',
        },
        { status: 201 }
      );
    }

    const djangoRes = await fetch(
      `${getDjangoOrigin()}/api/v1/enquiries/contact/submit/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone,
          country: parsed.data.country,
          branch_name: parsed.data.branchName ?? '',
          branch_slug: parsed.data.branchSlug ?? '',
          service: parsed.data.service ?? '',
          message: parsed.data.message,
        }),
      }
    );

    const data = (await djangoRes.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;

    if (!djangoRes.ok) {
      return NextResponse.json(
        {
          errors: data.errors ?? undefined,
          message:
            (typeof data.detail === 'string' && data.detail) ||
            (typeof data.message === 'string' && data.message) ||
            'Unable to submit your enquiry right now.',
        },
        { status: djangoRes.status }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json(
      { message: 'Unable to send your request right now. Please try again.' },
      { status: 400 }
    );
  }
}
