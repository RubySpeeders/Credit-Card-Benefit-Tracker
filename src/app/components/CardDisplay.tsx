'use client';

import { useState } from 'react';
import BenefitItem, { Benefit } from './BenefitItem';
import { updateBenefitUsage } from '@/app/actions/benefits';

export type Card = {
  id: string;
  name: string;
  issuer: string;
  annual_fee: number;
  benefits: Benefit[];
  userCardId?: string;
  benefitUsageCounts?: Record<string, number>;
  currentYearUsageCounts?: Record<string, number>;
  yearSaved?: number;
};

interface CardDisplayProps {
  card: Card;
  onUpdateBenefit?: (benefitId: string, action: 'add' | 'remove') => void;
}

const INTERVAL_ORDER = [
  'monthly',
  'quarterly',
  'semi-annually',
  'annually',
  'medallion-year',
  'anniversary',
  'every-4-years',
];

const INTERVAL_LABELS: Record<string, string> = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  'semi-annually': 'Semi-Annually',
  annually: 'Annually',
  'medallion-year': 'Medallion Year (Resets Feb 1)',
  anniversary: 'Card Anniversary',
  'every-4-years': 'Every 4 Years',
};

export default function CardDisplay({ card, onUpdateBenefit }: CardDisplayProps) {
  const [localUsageCounts, setLocalUsageCounts] = useState<Record<string, number>>(
    () => card.benefitUsageCounts ?? {}
  );

  const usageCounts = onUpdateBenefit
    ? (card.benefitUsageCounts ?? {})
    : localUsageCounts;

  const yearSaved = card.yearSaved ?? 0;
  const isFeeCovered = card.annual_fee > 0 ? yearSaved >= card.annual_fee : yearSaved > 0;

  const handleUpdateUsage = async (benefitId: string, action: 'add' | 'remove') => {
    if (onUpdateBenefit) {
      onUpdateBenefit(benefitId, action);
      return;
    }

    const benefit = card.benefits.find((b) => b.id === benefitId);
    const maxUses = Math.max(1, benefit?.max_uses ?? 1);
    const currentCount = localUsageCounts[benefitId] ?? 0;

    if (action === 'add' && currentCount >= maxUses) return;
    if (action === 'remove' && currentCount <= 0) return;

    const delta = action === 'add' ? 1 : -1;

    // Optimistically update count immediately
    setLocalUsageCounts((prev) => ({
      ...prev,
      [benefitId]: Math.min(maxUses, Math.max(0, (prev[benefitId] ?? 0) + delta)),
    }));

    //  Stop here if signed out (preview mode)
    if (!card.userCardId) return;

    // Persist to Postgres; revert delta if the call fails
    try {
      await updateBenefitUsage(card.userCardId, benefitId, action);
    } catch (error) {
      console.error('Failed to update benefit usage:', error);
      setLocalUsageCounts((prev) => ({
        ...prev,
        [benefitId]: Math.min(maxUses, Math.max(0, (prev[benefitId] ?? 0) - delta)),
      }));
    }
  };

  // Group benefits by reset_interval
  const groupedBenefits = card.benefits.reduce<Record<string, Benefit[]>>(
    (acc, benefit) => {
      const key = benefit.reset_interval;
      if (!acc[key]) acc[key] = [];
      acc[key].push(benefit);
      return acc;
    },
    {}
  );

  // Sort groups in logical frequency order (any unexpected intervals go at the end)
  const sortedIntervals = Object.keys(groupedBenefits).sort((a, b) => {
    const indexA = INTERVAL_ORDER.indexOf(a);
    const indexB = INTERVAL_ORDER.indexOf(b);
    return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
  });

  return (
    <div className="w-full max-w-md rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-md sm:p-6">
      <div className="mb-4 border-b border-gray-200 pb-3 sm:mb-5 sm:pb-4">
        <p className="text-xs font-bold tracking-wider text-gray-500 uppercase">
          {card.issuer}
        </p>
        <h2 className="mt-1 text-lg leading-tight font-bold text-gray-900 sm:text-xl">
          {card.name}
        </h2>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-gray-600 sm:text-sm">
            Annual Fee: ${card.annual_fee.toLocaleString('en-US')}
          </p>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
              isFeeCovered
                ? 'border border-green-200 bg-green-50 text-green-700'
                : yearSaved > 0
                  ? 'border border-blue-200 bg-blue-50 text-blue-700'
                  : 'bg-gray-200/70 text-gray-600'
            }`}
          >
            {isFeeCovered && (
              <svg
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )}
            Saved ${yearSaved.toLocaleString('en-US')} this year
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {sortedIntervals.map((interval) => (
          <div key={interval}>
            <h3 className="mb-2 px-1 text-xs font-bold tracking-wider text-gray-500 uppercase">
              {INTERVAL_LABELS[interval] ?? interval}
            </h3>
            <div className="space-y-2">
              {groupedBenefits[interval].map((benefit) => (
                <BenefitItem
                  key={benefit.id}
                  benefit={benefit}
                  usedCount={usageCounts[benefit.id] ?? 0}
                  onUpdateUsage={handleUpdateUsage}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
