'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LiquidDateTimePickerProps {
  value: string; // YYYY-MM-DDTHH:mm
  onChange: (value: string) => void;
  className?: string;
  compact?: boolean;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] as const;

function parseLocalString(val: string): Date {
  if (val) {
    const parsed = new Date(val);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d;
}

function toLocalString(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function LiquidDateTimePicker({
  value,
  onChange,
  className,
  compact = false,
}: LiquidDateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const popoverRef = React.useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = React.useState<{
    top: number;
    left: number;
    openUp: boolean;
  }>({ top: 0, left: 0, openUp: true });

  const selectedDate = React.useMemo(() => parseLocalString(value), [value]);
  const [viewYear, setViewYear] = React.useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(selectedDate.getMonth());

  React.useEffect(() => {
    if (open) {
      setViewYear(selectedDate.getFullYear());
      setViewMonth(selectedDate.getMonth());
    }
  }, [open, selectedDate]);

  const updatePosition = React.useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const popoverHeight = 350;
    const popoverWidth = 370;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < popoverHeight && rect.top > popoverHeight;
    const left = Math.max(
      12,
      Math.min(rect.left, window.innerWidth - popoverWidth - 12)
    );
    const top = openUp
      ? Math.max(12, rect.top - popoverHeight - 8)
      : rect.bottom + 8;
    setCoords({ top, left, openUp });
  }, []);

  React.useEffect(() => {
    if (!open) return;
    updatePosition();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClickOutside);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, updatePosition]);

  const today = new Date();
  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  ).getTime();

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const hour24 = selectedDate.getHours();
  const isPm = hour24 >= 12;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const minute = selectedDate.getMinutes();

  const updateDate = (year: number, month: number, day: number) => {
    const next = new Date(selectedDate);
    next.setFullYear(year, month, day);
    onChange(toLocalString(next));
  };

  const updateTime = (nextHour12: number, nextMin: number, nextPm: boolean) => {
    const next = new Date(selectedDate);
    let h24 = nextHour12 % 12;
    if (nextPm) h24 += 12;
    next.setHours(h24, nextMin, 0, 0);
    onChange(toLocalString(next));
  };

  const formattedDisplay = selectedDate.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleString(
    undefined,
    { month: 'long', year: 'numeric' }
  );

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex items-center justify-between gap-2 border border-[#C9A45C]/45 bg-white/90 text-left font-medium text-[#171B18] transition hover:border-[#146736]/60 focus:border-[#146736] focus:outline-none dark:border-[#C9A45C]/30 dark:bg-[#0D1E15] dark:text-[#F4F1EA]',
          compact
            ? 'h-8 rounded-full px-3 text-xs'
            : 'h-10 w-full rounded-xl px-3.5 text-sm',
          className
        )}
      >
        <span className="truncate">{formattedDisplay}</span>
        <CalendarClock className="h-3.5 w-3.5 shrink-0 text-[#146736] dark:text-[#6EE7A8]" />
      </button>

      {open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={popoverRef}
              style={{ top: coords.top, left: coords.left }}
              className="fixed z-[200] w-[370px] max-w-[calc(100vw-24px)] rounded-[22px] border border-[#C9A45C]/45 bg-[#FCFBF7]/[0.98] p-3.5 shadow-[0_24px_60px_-15px_rgba(10,30,18,0.35)] backdrop-blur-xl dark:border-[#C9A45C]/30 dark:bg-[#08140F]/[0.98]"
            >
              <div className="grid grid-cols-[1fr_132px] gap-3">
                {/* Calendar Column */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="font-serif text-[13.5px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                      {monthLabel}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={!canGoPrevMonth}
                        onClick={() => {
                          if (viewMonth === 0) {
                            setViewYear((y) => y - 1);
                            setViewMonth(11);
                          } else {
                            setViewMonth((m) => m - 1);
                          }
                        }}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-black/10 text-[#35423A] hover:bg-[#146736]/10 disabled:opacity-30 dark:border-white/10 dark:text-[#D5DFD8]"
                        aria-label="Previous month"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (viewMonth === 11) {
                            setViewYear((y) => y + 1);
                            setViewMonth(0);
                          } else {
                            setViewMonth((m) => m + 1);
                          }
                        }}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-black/10 text-[#35423A] hover:bg-[#146736]/10 dark:border-white/10 dark:text-[#D5DFD8]"
                        aria-label="Next month"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-bold uppercase tracking-wider text-[#66736A] dark:text-[#8E9B92]">
                    {WEEKDAYS.map((d) => (
                      <span key={d} className="py-1">
                        {d}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-0.5 text-center">
                    {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                      <span key={`empty-${idx}`} className="h-7" />
                    ))}
                    {Array.from({ length: daysInMonth }).map((_, idx) => {
                      const day = idx + 1;
                      const cellTime = new Date(
                        viewYear,
                        viewMonth,
                        day
                      ).getTime();
                      const isPast = cellTime < todayStart;
                      const isToday = cellTime === todayStart;
                      const isSelected =
                        selectedDate.getFullYear() === viewYear &&
                        selectedDate.getMonth() === viewMonth &&
                        selectedDate.getDate() === day;

                      return (
                        <button
                          key={day}
                          type="button"
                          disabled={isPast}
                          onClick={() => updateDate(viewYear, viewMonth, day)}
                          className={cn(
                            'flex h-7 w-7 items-center justify-center rounded-full text-[11.5px] font-semibold transition',
                            isSelected
                              ? 'bg-[#146736] text-white shadow-sm dark:bg-[#2EB04B]'
                              : isPast
                                ? 'cursor-not-allowed text-[#B2BAB4] dark:text-white/20'
                                : isToday
                                  ? 'border border-[#C9A45C] text-[#146736] hover:bg-[#146736]/10 dark:text-[#6EE7A8]'
                                  : 'text-[#171B18] hover:bg-[#146736]/10 dark:text-[#F4F1EA] dark:hover:bg-white/10'
                          )}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Column */}
                <div className="border-l border-[#C9A45C]/25 pl-3 dark:border-white/10">
                  <div className="mb-2 flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#66736A] dark:text-[#8E9B92]">
                    <Clock className="h-3 w-3 text-[#C9A45C]" />
                    <span>Time</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1">
                    {/* Hours */}
                    <div className="max-h-[175px] space-y-0.5 overflow-y-auto pr-0.5 [scrollbar-width:thin]">
                      {HOURS_12.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => updateTime(h, minute, isPm)}
                          className={cn(
                            'w-full rounded-lg py-1 text-center text-[11px] font-semibold transition',
                            hour12 === h
                              ? 'bg-[#146736] text-white dark:bg-[#2EB04B]'
                              : 'text-[#35423A] hover:bg-[#146736]/10 dark:text-[#D5DFD8] dark:hover:bg-white/10'
                          )}
                        >
                          {String(h).padStart(2, '0')}
                        </button>
                      ))}
                    </div>

                    {/* Minutes */}
                    <div className="max-h-[175px] space-y-0.5 overflow-y-auto pr-0.5 [scrollbar-width:thin]">
                      {MINUTES.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateTime(hour12, m, isPm)}
                          className={cn(
                            'w-full rounded-lg py-1 text-center text-[11px] font-semibold transition',
                            minute === m
                              ? 'bg-[#146736] text-white dark:bg-[#2EB04B]'
                              : 'text-[#35423A] hover:bg-[#146736]/10 dark:text-[#D5DFD8] dark:hover:bg-white/10'
                          )}
                        >
                          {String(m).padStart(2, '0')}
                        </button>
                      ))}
                    </div>

                    {/* AM/PM */}
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => updateTime(hour12, minute, false)}
                        className={cn(
                          'w-full rounded-lg py-1.5 text-center text-[11px] font-bold transition',
                          !isPm
                            ? 'bg-[#C9A45C] text-white'
                            : 'border border-black/10 text-[#35423A] hover:bg-[#C9A45C]/15 dark:border-white/10 dark:text-[#D5DFD8]'
                        )}
                      >
                        AM
                      </button>
                      <button
                        type="button"
                        onClick={() => updateTime(hour12, minute, true)}
                        className={cn(
                          'w-full rounded-lg py-1.5 text-center text-[11px] font-bold transition',
                          isPm
                            ? 'bg-[#C9A45C] text-white'
                            : 'border border-black/10 text-[#35423A] hover:bg-[#C9A45C]/15 dark:border-white/10 dark:text-[#D5DFD8]'
                        )}
                      >
                        PM
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#C9A45C]/20 pt-2.5 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    const next = new Date();
                    next.setHours(next.getHours() + 1, 0, 0, 0);
                    onChange(toLocalString(next));
                  }}
                  className="text-[11px] font-semibold text-[#8A6721] hover:underline dark:text-[#E5C158]"
                >
                  Today +1h
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="admin-liquid-btn-emerald rounded-full px-3.5 py-1 text-[11px] font-semibold"
                >
                  Done
                </button>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
