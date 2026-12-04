'use client';

import * as React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { m, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { useAuth } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/axios';
import { adminLoginSchema, type AdminLoginValues } from '@/schemas/auth.schema';

function getPostLoginPath(): string {
  if (typeof window === 'undefined') return '/';
  const hostname = window.location.hostname.toLowerCase();
  const configuredHost =
    process.env.NEXT_PUBLIC_ADMIN_HOST?.split(':')[0]?.trim().toLowerCase() ?? '';
  const onAdminSubdomain =
    hostname === 'admin.takhleesbusiness.com' ||
    hostname === 'admin.localhost' ||
    (configuredHost.length > 0 && hostname === configuredHost);
  return onAdminSubdomain ? '/' : '/admin';
}

export function AdminLoginForm() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: AdminLoginValues) => {
    setServerError(null);
    try {
      await login.mutateAsync(values);
      const target = getPostLoginPath();
      router.replace(target);
      router.refresh();
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          'Unable to reach the Django authentication server. Please verify it is running.'
        )
      );
    }
  };

  return (
    <div className="relative flex min-h-screen w-full overflow-x-hidden bg-[#FAF6ED] text-[#171B18] transition-colors duration-300 dark:bg-[#050C08] dark:text-[#F4F1EA]">
      {/* ================= LEFT PANEL (~45%): BRAND & ARCHITECTURAL SKYLINE ================= */}
      <aside
        aria-label="Takhlees Admin Portal Overview"
        className="relative hidden shrink-0 flex-col justify-between overflow-hidden bg-[#032D1B] md:flex md:w-[40%] lg:w-[45%] dark:bg-[#031A10]"
      >
        {/* Architectural Dubai Skyline with gentle load reveal */}
        <m.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src="/images/admin-login-skyline.webp"
            alt="Dubai architectural skyline in deep emerald twilight"
            fill
            priority
            sizes="(min-width: 1024px) 46vw, 40vw"
            className="object-cover object-bottom"
          />
        </m.div>

        {/* Deep emerald architectural scrim ensuring crisp contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(3,42,25,0.94)_0%,rgba(4,52,32,0.72)_46%,rgba(3,36,22,0.22)_76%,rgba(2,24,15,0.68)_100%)] dark:bg-[linear-gradient(180deg,rgba(2,24,15,0.96)_0%,rgba(3,32,20,0.78)_48%,rgba(2,22,14,0.34)_78%,rgba(2,16,10,0.78)_100%)]"
        />

        {/* Restrained champagne-gold architectural horizon curves at left/bottom */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 220"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-40 w-full opacity-75"
        >
          <path
            d="M -20 140 C 120 72, 260 198, 620 120"
            stroke="url(#takhleesGoldWave)"
            strokeWidth="1.25"
          />
          <path
            d="M -20 176 C 145 104, 310 218, 620 156"
            stroke="url(#takhleesGoldWave)"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <defs>
            <linearGradient id="takhleesGoldWave" x1="0" y1="0" x2="600" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E5C158" stopOpacity="0.15" />
              <stop offset="45%" stopColor="#C9A45C" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#E5C158" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>

        {/* Subtle flowing curved seam blending Left Emerald Panel into Right Ivory Canvas */}
        <svg
          aria-hidden="true"
          viewBox="0 0 96 900"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -right-px inset-y-0 z-10 hidden h-full w-16 lg:block xl:w-24"
        >
          <path
            d="M 96 0 L 96 900 L 18 900 C 64 680, 12 430, 54 185 C 68 102, 46 38, 18 0 Z"
            className="fill-[#FAF6ED] transition-colors duration-300 dark:fill-[#050C08]"
          />
          <path
            d="M 18 0 C 46 38, 68 102, 54 185 C 12 430, 64 680, 18 900"
            stroke="#C9A45C"
            strokeOpacity="0.55"
            strokeWidth="1.35"
          />
        </svg>

        {/* Left Panel Vertically Centered Brand Narrative */}
        <div className="relative z-10 flex flex-1 flex-col justify-between px-7 py-9 md:px-7 lg:px-11 xl:px-14 xl:py-12">
          <div className="flex flex-1 flex-col justify-center pb-20 lg:pb-24">
            <div className="max-w-[390px]">
              <h2 className="font-serif text-[32px] font-semibold leading-[1.12] tracking-[-0.02em] text-[#FAF8F2] lg:text-[42px] xl:text-[48px]">
                Takhlees
                <br />
                Admin Portal
              </h2>
              <p className="mt-4 max-w-[350px] text-[14px] leading-relaxed text-[#D8E5DD] lg:mt-5 lg:text-[15.5px]">
                A secure platform to manage services, operations and business
                requests.
              </p>
            </div>
          </div>

          <div className="hidden pt-4 md:block">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#C9A45C]/85">
              Takhlees Business · UAE &amp; India
            </p>
          </div>
        </div>
      </aside>

      {/* ================= RIGHT PANEL (~55%): LOGIN EXPERIENCE ================= */}
      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-12 sm:px-8 lg:px-10 xl:px-14">
        {/* Luxury UAE Limestone & Emerald Architectural Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <Image
            src="/images/about/our-story-bg-light.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover object-right opacity-95 dark:hidden"
          />
          <Image
            src="/images/about/our-story-bg-dark.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="hidden object-cover object-right opacity-95 dark:block"
          />
          {/* Left-edge soft seam fade + ambient contrast scrim */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(250,246,237,0.92)_0%,rgba(250,246,237,0.38)_36%,rgba(250,246,237,0.16)_100%)] dark:bg-[linear-gradient(90deg,rgba(5,12,8,0.92)_0%,rgba(5,12,8,0.45)_38%,rgba(5,12,8,0.28)_100%)]" />
        </div>

        {/* Website-Matching Liquid Theme Toggle (Top-Right, Zero Outer Border) */}
        <div
          data-testid="admin-login-theme-toggle"
          className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6"
        >
          <ThemeToggle />
        </div>

        {/* Refined Executive Login Card */}
        <m.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-[432px]"
        >
          <div className="relative overflow-hidden rounded-[28px] border border-[#C9A45C]/45 bg-[#FFFDF8]/[0.86] p-7 shadow-[0_28px_72px_-20px_rgba(4,48,29,0.24),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-sm sm:p-9 md:backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08150E]/[0.84] dark:shadow-[0_32px_80px_-18px_rgba(0,0,0,0.88)]">
            {/* Subtle top champagne-gold horizon accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#146736] via-[#C9A45C] to-[#146736]"
            />

            {/* Parallel Brand Crest (Emblem + Arabic تخليص / TAKHLEES + Admin Portal) */}
            <div className="flex flex-col items-center text-center">
              <div className="mb-5 inline-flex max-w-full flex-nowrap items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-[#C9A45C]/35 bg-[#FAF6ED]/85 px-3 py-1.5 shadow-xs sm:gap-3 sm:px-4 sm:py-2 dark:border-[#C9A45C]/25 dark:bg-[#0D2016]/85">
                <div className="inline-flex shrink-0 items-center gap-2">
                  <Image
                    src="/icons/takhlees-emblem.png"
                    alt="Takhlees Emblem"
                    width={28}
                    height={28}
                    priority
                    className="h-6 w-6 shrink-0 object-contain sm:h-7 sm:w-7"
                  />
                  <div className="flex flex-col justify-center leading-none">
                    <span
                      dir="rtl"
                      className="text-right text-[10px] font-bold text-[#243329] sm:text-[11px] dark:text-[#C5D1C9]"
                    >
                      تـخـلـيـص
                    </span>
                    <span className="mt-0.5 font-sans text-[12px] font-extrabold uppercase tracking-[0.07em] text-[#141A15] sm:text-[13.5px] sm:tracking-[0.08em] dark:text-[#F5F1E8]">
                      TAKHLEES
                    </span>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="h-5 w-px shrink-0 bg-[#C9A45C]/45 sm:h-6 dark:bg-[#C9A45C]/30"
                />

                <div className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#C9A45C]/30 bg-[#146736]/[0.09] px-2 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#0E5930] sm:gap-1.5 sm:px-2.5 sm:text-[10px] sm:tracking-[0.16em] dark:border-[#C9A45C]/25 dark:bg-[#20B765]/15 dark:text-[#6EE7A8]">
                  <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Admin Portal</span>
                </div>
              </div>

              <h1 className="font-serif text-[28px] font-semibold leading-tight tracking-[-0.015em] text-[#141A15] sm:text-[31px] dark:text-[#F5F1E8]">
                Welcome Back
              </h1>
              <p className="mt-1.5 max-w-[320px] text-[13.5px] leading-relaxed text-[#525D56] dark:text-[#A9B7AE]">
                Sign in with your Takhlees administrator credentials to
                continue to the dashboard.
              </p>
            </div>

            {/* Authentication Form (Django /accounts/login + SimpleJWT cookies) */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-7 space-y-4"
            >
              {serverError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#C2242B]/30 bg-[#C2242B]/[0.08] px-4 py-3 text-[13px] font-medium text-[#A31C1B] dark:border-[#F87171]/30 dark:bg-[#C2242B]/15 dark:text-[#FCA5A5]"
                >
                  {serverError}
                </div>
              )}

              {/* Email Address */}
              <div>
                <label
                  htmlFor="admin-login-email"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#2A332D] dark:text-white/80"
                >
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <Mail
                    className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#2F4738] dark:text-white/65"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-login-email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    placeholder="Enter your admin email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? 'admin-email-error' : undefined
                    }
                    {...register('email')}
                    className="h-11 w-full rounded-xl border border-[#C9A45C]/30 bg-white/90 pl-10 pr-4 text-[14px] text-[#171717] placeholder:text-[#737B75] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 focus:border-[#146736]/65 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#146736]/18 dark:border-white/15 dark:bg-[#0D1C14]/90 dark:text-white dark:placeholder:text-white/40 dark:focus:border-[#2EB04B]/65 dark:focus:ring-[#2EB04B]/20"
                  />
                </div>
                {errors.email && (
                  <p
                    id="admin-email-error"
                    role="alert"
                    className="mt-1.5 text-[12px] font-medium text-[#C2242B] dark:text-[#F87171]"
                  >
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password with Show/Hide Toggle */}
              <div>
                <label
                  htmlFor="admin-login-password"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#2A332D] dark:text-white/80"
                >
                  Password
                </label>
                <div className="relative flex items-center">
                  <Lock
                    className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#2F4738] dark:text-white/65"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'admin-password-error' : undefined
                    }
                    {...register('password')}
                    className="h-11 w-full rounded-xl border border-[#C9A45C]/30 bg-white/90 pl-10 pr-11 text-[14px] text-[#171717] placeholder:text-[#737B75] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 focus:border-[#146736]/65 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#146736]/18 dark:border-white/15 dark:bg-[#0D1C14]/90 dark:text-white dark:placeholder:text-white/40 dark:focus:border-[#2EB04B]/65 dark:focus:ring-[#2EB04B]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-full text-[#4E5550] transition-colors hover:bg-black/5 hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p
                    id="admin-password-error"
                    role="alert"
                    className="mt-1.5 text-[12px] font-medium text-[#C2242B] dark:text-[#F87171]"
                  >
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Primary Capsule Sign-In CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative isolate mt-3 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full border border-[#C9A45C]/50 bg-[linear-gradient(180deg,#158A49_0%,#0B6633_54%,#054220_100%)] px-6 text-[14.5px] font-semibold tracking-wide text-white shadow-[0_14px_30px_-10px_rgba(11,102,51,0.52)] transition-all duration-300 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A05A] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 dark:bg-[linear-gradient(180deg,#25A85C_0%,#117D42_55%,#074724_100%)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-1 z-[1] h-[38%] rounded-full bg-gradient-to-b from-white/35 via-white/10 to-transparent"
                />
                <span className="relative z-10 inline-flex items-center gap-2">
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Admin</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </span>
              </button>
            </form>

            {/* Restrained Security Reassurance Footer */}
            <div className="mt-6 flex flex-col items-center gap-2.5 border-t border-[#C9A45C]/25 pt-5 text-center dark:border-white/10">
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#525E56] dark:text-[#98A69C]">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-[#146736] dark:text-[#C9A45C]"
                  aria-hidden="true"
                />
                <span>Secure · Reliable · Encrypted Access</span>
              </div>
            </div>
          </div>
        </m.div>
      </main>
    </div>
  );
}
