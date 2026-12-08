import { NextResponse } from 'next/server';
import { z } from 'zod';

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB per file
const MAX_ATTACHMENTS = 5;
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
]);
const ALLOWED_EXTENSIONS = /\.(pdf|jpe?g|png)$/i;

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
  emirate: z.string().trim().max(64, 'Emirate is too long.').optional(),
  service: z.string().trim().max(180, 'Service name is too long.').optional(),
  category: z.string().trim().max(140, 'Category is too long.').optional(),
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
    const contentType = request.headers.get('content-type') ?? '';
    let payload: Record<string, unknown> = {};
    const attachmentNames: string[] = [];

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      payload = {
        name: String(formData.get('name') ?? ''),
        email: String(formData.get('email') ?? ''),
        phone: String(formData.get('phone') ?? ''),
        country: String(formData.get('country') ?? ''),
        emirate: formData.get('emirate')
          ? String(formData.get('emirate'))
          : undefined,
        service: formData.get('service')
          ? String(formData.get('service'))
          : undefined,
        category: formData.get('category')
          ? String(formData.get('category'))
          : undefined,
        message: String(formData.get('message') ?? ''),
      };

      const files = formData
        .getAll('attachments')
        .filter((item): item is File => item instanceof File && item.size > 0);

      if (files.length > MAX_ATTACHMENTS) {
        return NextResponse.json(
          {
            errors: {
              attachments: [
                `You can attach up to ${MAX_ATTACHMENTS} files per request.`,
              ],
            },
            message: `You can attach up to ${MAX_ATTACHMENTS} files per request.`,
          },
          { status: 400 }
        );
      }

      for (const file of files) {
        if (file.size > MAX_ATTACHMENT_BYTES) {
          return NextResponse.json(
            {
              errors: {
                attachments: [`"${file.name}" exceeds the 10 MB file limit.`],
              },
              message: `"${file.name}" exceeds the 10 MB file limit.`,
            },
            { status: 400 }
          );
        }

        const hasValidMime = ALLOWED_MIME_TYPES.has(file.type.toLowerCase());
        const hasValidExt = ALLOWED_EXTENSIONS.test(file.name);
        if (!hasValidMime || !hasValidExt) {
          return NextResponse.json(
            {
              errors: {
                attachments: [
                  `"${file.name}" must be a PDF, JPG, or PNG file.`,
                ],
              },
              message: `"${file.name}" must be a PDF, JPG, or PNG file.`,
            },
            { status: 400 }
          );
        }

        attachmentNames.push(file.name);
      }
    } else {
      payload = (await request.json()) as Record<string, unknown>;
    }

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      return buildValidationErrorResponse(parsed.error);
    }

    return NextResponse.json(
      {
        status: 'received',
        service: parsed.data.service ?? null,
        attachmentsCount: attachmentNames.length,
        message: parsed.data.service
          ? `Thank you for your ${parsed.data.service} consultation request. Our UAE specialist will review your requirements and reach out shortly.`
          : 'Thank you for reaching out. Our UAE corporate consultant will contact you shortly.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { message: 'Unable to send your request right now. Please try again.' },
      { status: 400 }
    );
  }
}
