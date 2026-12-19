import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDemoMode } from '@/lib/demo/config';

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(
    /\/+$/,
    ''
  );

const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your business email address.')
    .max(254, 'Email address is too long.')
    .email('Please enter a valid business email address.'),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = newsletterSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ??
        'Please enter a valid business email address.';
      return NextResponse.json(
        { errors: { email: [firstError] }, message: firstError },
        { status: 400 }
      );
    }

    if (isDemoMode()) {
      return NextResponse.json(
        {
          id: 999,
          email: parsed.data.email,
          message: 'Subscribed to Takhlees Business Briefing (Demo Preview).',
        },
        { status: 201 }
      );
    }

    const djangoRes = await fetch(
      `${getDjangoOrigin()}/api/v1/enquiries/newsletter/subscribe/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: parsed.data.email,
          source: 'business-briefing',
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
          message:
            (typeof data.detail === 'string' && data.detail) ||
            (typeof data.message === 'string' && data.message) ||
            'Unable to process your subscription right now.',
        },
        { status: djangoRes.status }
      );
    }

    return NextResponse.json(data, { status: djangoRes.status });
  } catch {
    return NextResponse.json(
      {
        message:
          'Unable to process your subscription right now. Please try again.',
      },
      { status: 400 }
    );
  }
}
