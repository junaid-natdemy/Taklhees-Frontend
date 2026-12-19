/**
 * Demo Mode Configuration
 *
 * When NEXT_PUBLIC_USE_DEMO_DATA=true, public pages, API loaders, and interactive
 * forms serve local demo data without requiring a running Django backend.
 */
export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_DEMO_DATA === 'true';
}
