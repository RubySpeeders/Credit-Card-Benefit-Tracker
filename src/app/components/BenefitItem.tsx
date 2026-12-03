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
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 md:px-4 md:py-3">
        {/* Left/Center: Clickable on mobile to expand; static on desktop */}
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="flex items-center justify-between flex-1 min-w-0 gap-2 text-left cursor-pointer md:cursor-default"
        >
          <div className="flex items-center gap-2 min-w-0">
            {benefit.monetary_value > 0 && (
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 transition-colors ${
                  isUsed
                    ? 'bg-gray-100 text-gray-400'
                    : 'bg-blue-50 text-blue-700'
                }`}
              >
                ${benefit.monetary_value}
              </span>
            )}
            <h3
              className={`text-sm sm:text-base font-medium truncate md:whitespace-normal transition-colors ${
                isUsed ? 'text-gray-400 line-through' : 'text-gray-900'
              }`}
            >
              {benefit.title}
            </h3>
          </div>

          {/* Caret: Mobile only */}
          <svg
            className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 md:hidden ${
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
          className={`flex items-center justify-center w-7 h-7 transition-colors border-2 rounded-full shrink-0 cursor-pointer ${
            isUsed
              ? 'bg-green-500 border-green-500 text-white'
              : 'bg-transparent border-gray-300 hover:border-gray-400'
          }`}
        >
          {isUsed && (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
        } px-3 pb-3 pt-2 md:px-4 md:pt-0 text-xs sm:text-sm text-gray-500 border-t border-gray-100 md:border-t-0 bg-gray-50/50 md:bg-transparent`}
      >
        {benefit.description}
      </div>
    </div>
  );
}