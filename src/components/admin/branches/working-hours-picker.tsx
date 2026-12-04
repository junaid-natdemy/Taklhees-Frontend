'use client';

import * as React from 'react';
import { Clock } from 'lucide-react';
import {
  LiquidSelect,
  type LiquidSelectOption,
} from '@/components/admin/ui/liquid-select';
import { cn } from '@/lib/utils';

const DAY_OPTIONS: readonly LiquidSelectOption[] = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
].map((day) => ({ value: day, label: day }));

const TIME_OPTIONS: readonly LiquidSelectOption[] = Array.from(
  { length: 24 },
  (_, idx) => {
    const hour = Math.floor(idx / 2) + 1;
    const mins = idx % 2 === 0 ? '00' : '30';
    const val = `${hour}:${mins}`;
    return { value: val, label: val };
  }
);

const PERIODS = ['AM', 'PM'] as const;

interface ParsedHours {
  enabled: boolean;
  fromDay: string;
  toDay: string;
  fromTime: string;
  fromPeriod: 'AM' | 'PM';
  toTime: string;
  toPeriod: 'AM' | 'PM';
}

const DEFAULT_HOURS: Omit<ParsedHours, 'enabled'> = {
  fromDay: 'Mon',
  toDay: 'Sat',
  fromTime: '8:00',
  fromPeriod: 'AM',
  toTime: '8:00',
  toPeriod: 'PM',
};

function parseWorkingHours(raw: string, defaultEnabled: boolean): ParsedHours {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { enabled: defaultEnabled, ...DEFAULT_HOURS };
  }

  const match = trimmed.match(
    /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s*[-–]\s*(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s*[·|]\s*(\d{1,2}:\d{2})\s*(AM|PM)\s*[-–]\s*(\d{1,2}:\d{2})\s*(AM|PM)$/i
  );

  if (!match) {
    return { enabled: true, ...DEFAULT_HOURS };
  }

  return {
    enabled: true,
    fromDay: match[1],
    toDay: match[2],
    fromTime: match[3],
    fromPeriod: match[4].toUpperCase() as 'AM' | 'PM',
    toTime: match[5],
    toPeriod: match[6].toUpperCase() as 'AM' | 'PM',
  };
}

function formatWorkingHours(state: ParsedHours): string {
  if (!state.enabled) return '';
  return `${state.fromDay} - ${state.toDay} · ${state.fromTime} ${state.fromPeriod} - ${state.toTime} ${state.toPeriod}`;
}

interface PeriodToggleProps {
  value: 'AM' | 'PM';
  testId: string;
  onChange: (period: 'AM' | 'PM') => void;
}

function PeriodToggle({ value, testId, onChange }: PeriodToggleProps) {
  return (
    <div
      role="group"
      aria-label="AM or PM"
      className="inline-flex h-10 shrink-0 items-center rounded-xl border border-[#C9A45C]/30 bg-white/80 p-1 dark:border-white/15 dark:bg-[#0D1E15]/90"
    >
      {PERIODS.map((period) => {
        const active = value === period;
        return (
          <button
            key={period}
            type="button"
            data-testid={`${testId}-${period.toLowerCase()}`}
            aria-pressed={active}
            onClick={() => onChange(period)}
            className={cn(
              'h-8 rounded-lg px-2.5 text-[11.5px] font-bold transition-all',
              active
                ? 'admin-liquid-btn-emerald'
                : 'text-[#5C6A61] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-white'
            )}
          >
            {period}
          </button>
        );
      })}
    </div>
  );
}

interface WorkingHoursPickerProps {
  value: string;
  defaultEnabled?: boolean;
  labelClassName: string;
  onChange: (formatted: string) => void;
}

export function WorkingHoursPicker({
  value,
  defaultEnabled = true,
  labelClassName,
  onChange,
}: WorkingHoursPickerProps) {
  const [state, setState] = React.useState<ParsedHours>(() =>
    parseWorkingHours(value, defaultEnabled)
  );

  const update = (patch: Partial<ParsedHours>) => {
    const next = { ...state, ...patch };
    setState(next);
    onChange(formatWorkingHours(next));
  };

  React.useEffect(() => {
    if (state.enabled && !value) {
      onChange(formatWorkingHours(state));
    }
    // Sync initial formatted hours on mount when enabled
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const previewText = formatWorkingHours(state);

  return (
    <div className="rounded-2xl border border-[#C9A45C]/30 bg-white/55 p-4 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={cn(labelClassName, 'mb-0 flex items-center gap-1.5')}>
          <Clock className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
          <span>Working Hours</span>
        </span>

        <label className="inline-flex cursor-pointer items-center gap-2 text-[11.5px] font-semibold text-[#35423A] dark:text-[#B8C4BC]">
          <input
            type="checkbox"
            checked={state.enabled}
            data-testid="working-hours-toggle"
            onChange={(e) => update({ enabled: e.target.checked })}
            className="h-3.5 w-3.5 accent-[#146736]"
          />
          <span>{state.enabled ? 'Enabled' : 'Hidden'}</span>
        </label>
      </div>

      {state.enabled ? (
        <div className="mt-3 space-y-3">
          {/* Row 1: Day Range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#5C6A61] dark:text-[#8E9B92]">
                From Day
              </span>
              <LiquidSelect
                ariaLabel="From day"
                testId="hours-from-day"
                value={state.fromDay}
                options={DAY_OPTIONS}
                onChange={(val) => update({ fromDay: val })}
              />
            </div>

            <div>
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#5C6A61] dark:text-[#8E9B92]">
                To Day
              </span>
              <LiquidSelect
                ariaLabel="To day"
                testId="hours-to-day"
                value={state.toDay}
                options={DAY_OPTIONS}
                onChange={(val) => update({ toDay: val })}
              />
            </div>
          </div>

          {/* Row 2: Open & Close Time + AM/PM */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#5C6A61] dark:text-[#8E9B92]">
                Open Time
              </span>
              <div className="flex items-center gap-1.5">
                <LiquidSelect
                  ariaLabel="Open time"
                  testId="hours-from-time"
                  value={state.fromTime}
                  options={TIME_OPTIONS}
                  onChange={(val) => update({ fromTime: val })}
                />
                <PeriodToggle
                  value={state.fromPeriod}
                  testId="hours-from-period"
                  onChange={(period) => update({ fromPeriod: period })}
                />
              </div>
            </div>

            <div>
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#5C6A61] dark:text-[#8E9B92]">
                Close Time
              </span>
              <div className="flex items-center gap-1.5">
                <LiquidSelect
                  ariaLabel="Close time"
                  testId="hours-to-time"
                  value={state.toTime}
                  options={TIME_OPTIONS}
                  onChange={(val) => update({ toTime: val })}
                />
                <PeriodToggle
                  value={state.toPeriod}
                  testId="hours-to-period"
                  onChange={(period) => update({ toPeriod: period })}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#C9A45C]/25 bg-white/75 px-3.5 py-2 text-[12px] font-semibold text-[#146736] dark:border-white/10 dark:bg-[#0D1E15]/80 dark:text-[#6EE7A8]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B786F] dark:text-[#8E9B92]">
              Schedule Preview
            </span>
            <span data-testid="working-hours-preview">{previewText}</span>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-[11.5px] text-[#6B786F] dark:text-[#8E9B92]">
          Working hours will not be shown on the public branch page.
        </p>
      )}
    </div>
  );
}
