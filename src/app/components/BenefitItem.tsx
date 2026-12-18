'use client';

import { useState } from 'react';

export type Benefit = {
  id: string;
  title: string;
  monetary_value: number;
  reset_interval: string;
  description: string;
  max_uses?: number;
  unit_label?: string | null;
};

interface BenefitItemProps {
  benefit: Benefit;
  usedCount: number;
  onUpdateUsage: (id: string, action: 'add' | 'remove') => void;
}

export default function BenefitItem({
  benefit,
  usedCount,
  onUpdateUsage,
}: BenefitItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const maxUses = Math.max(1, benefit.max_uses ?? 1);
  const isMultiUse = maxUses > 1;
  const isFullyUsed = usedCount >= maxUses;
  const unitLabel = benefit.unit_label || 'Pass';
  const perUseValue =
    isMultiUse && benefit.monetary_value > 0
      ? Math.round(benefit.monetary_value / maxUses)
      : 0;

  // Standard Single-Use Perk
  if (!isMultiUse) {
    return (
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 md:px-4 md:py-3">
          {/* Left/Center: Clickable on mobile to expand; static on desktop */}
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-left md:cursor-default"
          >
            <div className="flex min-w-0 items-center gap-2">
              {benefit.monetary_value > 0 && (
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold transition-colors ${
                    isFullyUsed ? 'bg-gray-100 text-gray-400' : 'bg-blue-50 text-blue-700'
                  }`}
                >
                  ${benefit.monetary_value}
                </span>
              )}
              <h3
                className={`truncate text-sm font-medium transition-colors sm:text-base md:whitespace-normal ${
                  isFullyUsed ? 'text-gray-400 line-through' : 'text-gray-900'
                }`}
              >
                {benefit.title}
              </h3>
            </div>

            {/* Caret: Mobile only */}
            <svg
              className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 md:hidden ${
                isExpanded ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {/* Right: Checkmark toggle */}
          <button
            type="button"
            onClick={() => onUpdateUsage(benefit.id, isFullyUsed ? 'remove' : 'add')}
            aria-label={`Mark ${benefit.title} as ${isFullyUsed ? 'unused' : 'used'}`}
            className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-colors ${
              isFullyUsed
                ? 'border-green-500 bg-green-500 text-white'
                : 'border-gray-300 bg-transparent hover:border-gray-400'
            }`}
          >
            {isFullyUsed && (
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Description: Toggleable on mobile, always visible on desktop */}
        <div
          className={`${
            isExpanded ? 'block' : 'hidden md:block'
          } border-t border-gray-100 bg-gray-50/50 px-3 pt-2 pb-3 text-xs text-gray-500 sm:text-sm md:border-t-0 md:bg-transparent md:px-4 md:pt-0`}
        >
          {benefit.description}
        </div>
      </div>
    );
  }

  // Multi-Use Dropdown Perk (e.g., 4 Sky Club Guest Passes)
  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-gray-50/60 md:px-4 md:py-3"
      >
        <div className="flex min-w-0 items-center gap-2">
          {benefit.monetary_value > 0 && (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold transition-colors ${
                isFullyUsed ? 'bg-gray-100 text-gray-400' : 'bg-blue-50 text-blue-700'
              }`}
            >
              ${benefit.monetary_value}
            </span>
          )}
          <h3
            className={`truncate text-sm font-medium transition-colors sm:text-base md:whitespace-normal ${
              isFullyUsed ? 'text-gray-400 line-through' : 'text-gray-900'
            }`}
          >
            {benefit.title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
              isFullyUsed
                ? 'bg-green-500 text-white'
                : usedCount > 0
                  ? 'border border-blue-200 bg-blue-50 text-blue-700'
                  : 'bg-gray-100 text-gray-600'
            }`}
          >
            {isFullyUsed && (
              <svg
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )}
            {usedCount} / {maxUses}
          </span>

          <svg
            className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
              isExpanded ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </button>

      {/* Desktop always-visible description */}
      <div className="hidden px-4 pb-3 text-xs text-gray-500 sm:text-sm md:block">
        {benefit.description}
      </div>

      {/* Expandable Pass Checklist (Mobile + Desktop) */}
      {isExpanded && (
        <div className="border-t border-gray-100 bg-gray-50/60 px-3 py-2.5 md:px-4">
          <p className="mb-2.5 text-xs text-gray-500 md:hidden">{benefit.description}</p>

          <div className="space-y-1.5">
            {Array.from({ length: maxUses }, (_, idx) => {
              const isPassUsed = idx < usedCount;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onUpdateUsage(benefit.id, isPassUsed ? 'remove' : 'add')}
                  className="flex w-full cursor-pointer items-center justify-between rounded-md border border-gray-200/80 bg-white px-3 py-2 text-left transition-colors hover:border-gray-300"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-medium sm:text-sm ${
                        isPassUsed ? 'text-gray-400 line-through' : 'text-gray-800'
                      }`}
                    >
                      {unitLabel} {idx + 1}
                    </span>
                    {perUseValue > 0 && (
                      <span className="text-xs text-gray-400">(${perUseValue})</span>
                    )}
                  </div>

                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      isPassUsed
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-300 bg-transparent'
                    }`}
                  >
                    {isPassUsed && (
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.5"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
