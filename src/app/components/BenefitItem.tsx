'use client';

import React, { useState } from 'react';

export type Benefit = {
  id: string;
  title: string;
  monetary_value: number;
  reset_interval: string;
  description: string;
};

interface BenefitItemProps {
  benefit: Benefit;
  isUsed: boolean;
  onToggle: (id: string) => void;
}

export default function BenefitItem({ benefit, isUsed, onToggle }: BenefitItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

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
                  isUsed ? 'bg-gray-100 text-gray-400' : 'bg-blue-50 text-blue-700'
                }`}
              >
                ${benefit.monetary_value}
              </span>
            )}
            <h3
              className={`truncate text-sm font-medium transition-colors sm:text-base md:whitespace-normal ${
                isUsed ? 'text-gray-400 line-through' : 'text-gray-900'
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
          onClick={() => onToggle(benefit.id)}
          aria-label={`Mark ${benefit.title} as ${isUsed ? 'unused' : 'used'}`}
          className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-colors ${
            isUsed
              ? 'border-green-500 bg-green-500 text-white'
              : 'border-gray-300 bg-transparent hover:border-gray-400'
          }`}
        >
          {isUsed && (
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
