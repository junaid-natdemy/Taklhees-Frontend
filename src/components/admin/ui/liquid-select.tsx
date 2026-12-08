'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LiquidSelectOption {
  value: string;
  label: string;
}

interface LiquidSelectProps {
  id?: string;
  value: string;
  selectedValues?: readonly string[];
  closeOnSelect?: boolean;
  options: readonly LiquidSelectOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  testId?: string;
  className?: string;
  placeholder?: string;
}

export function LiquidSelect({
  id,
  value,
  selectedValues,
  closeOnSelect = true,
  options,
  onChange,
  ariaLabel,
  testId,
  className,
  placeholder = 'Select...',
}: LiquidSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [coords, setCoords] = React.useState<{
    top: number;
    left: number;
    width: number;
    openUp: boolean;
  } | null>(null);

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const updatePosition = React.useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estimatedHeight = Math.min(options.length * 36 + 12, 216);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight;

    setCoords({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left: rect.left,
      width: Math.max(rect.width, 96),
      openUp,
    });
  }, [options.length]);

  React.useEffect(() => {
    if (!open) return;
    updatePosition();

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleReposition = () => updatePosition();

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, updatePosition]);

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        data-testid={testId}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-[#C9A45C]/30 bg-white/85 px-3 text-left text-[13.5px] font-medium text-[#171B18] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 hover:border-[#146736]/45 focus:border-[#146736]/65 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#146736]/18 dark:border-white/15 dark:bg-[#0D1E15]/90 dark:text-[#F4F1EA] dark:hover:border-[#2EB04B]/45 dark:focus:border-[#2EB04B]/65 dark:focus:ring-[#2EB04B]/20',
          open && 'border-[#146736]/65 ring-2 ring-[#146736]/18 dark:border-[#2EB04B]/65',
          className
        )}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-[#5C6A61] transition-transform duration-200 dark:text-[#98A69C]',
            open && 'rotate-180 text-[#146736] dark:text-[#6EE7A8]'
          )}
        />
      </button>

      {open &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: coords.width,
              transform: coords.openUp ? 'translateY(-100%)' : undefined,
            }}
            className="z-[140] max-h-52 space-y-1 overflow-y-auto rounded-2xl border border-[#C9A45C]/45 bg-[#FAF6ED]/95 p-1.5 shadow-[0_20px_48px_-14px_rgba(11,59,40,0.34)] backdrop-blur-xl [scrollbar-width:thin] dark:border-[#C9A45C]/30 dark:bg-[#0D1E15]/95 dark:shadow-[0_24px_56px_-14px_rgba(0,0,0,0.85)]"
          >
            {options.map((opt) => {
              const isSelected = selectedValues
                ? selectedValues.includes(opt.value)
                : opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  data-testid={testId ? `${testId}-option-${opt.value}` : undefined}
                  onClick={() => {
                    onChange(opt.value);
                    if (closeOnSelect) {
                      setOpen(false);
                    }
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors',
                    isSelected
                      ? 'bg-[#146736] text-white dark:bg-[#20B765] dark:text-[#050B08]'
                      : 'text-[#171B18] hover:bg-[#146736]/10 hover:text-[#146736] dark:text-[#E5ECE7] dark:hover:bg-white/[0.08] dark:hover:text-[#6EE7A8]'
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}
