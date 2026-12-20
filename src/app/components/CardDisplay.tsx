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
};

interface CardDisplayProps {
  card: Card;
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

export default function CardDisplay({ card }: CardDisplayProps) {
  const [usageCounts, setUsageCounts] = useState<Record<string, number>>(
    () => card.benefitUsageCounts ?? {}
  );

  const handleUpdateUsage = async (benefitId: string, action: 'add' | 'remove') => {
    const benefit = card.benefits.find((b) => b.id === benefitId);
    const maxUses = Math.max(1, benefit?.max_uses ?? 1);
    const currentCount = usageCounts[benefitId] ?? 0;

    if (action === 'add' && currentCount >= maxUses) return;
    if (action === 'remove' && currentCount <= 0) return;

    const delta = action === 'add' ? 1 : -1;

    // Optimistically update count immediately
    setUsageCounts((prev) => ({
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
      setUsageCounts((prev) => ({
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
        <p className="mt-1.5 text-xs font-medium text-gray-600 sm:text-sm">
          Annual Fee: ${card.annual_fee}
        </p>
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
