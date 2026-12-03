'use client';

import { useState } from 'react';
import BenefitItem, { Benefit } from './BenefitItem';
import { toggleBenefitUsage } from '@/app/actions/benefits';

export type Card = {
  id: string;
  name: string;
  issuer: string;
  annual_fee: number;
  benefits: Benefit[];
  userCardId?: string;
  usedBenefitIds?: string[];
};

interface CardDisplayProps {
  card: Card;
}

const INTERVAL_ORDER = [
  'monthly',
  'quarterly',
  'semi-annually',
  'annually',
  'anniversary',
  'every-4-years',
];

const INTERVAL_LABELS: Record<string, string> = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  'semi-annually': 'Semi-Annually',
  annually: 'Annually',
  anniversary: 'Card Anniversary',
  'every-4-years': 'Every 4 Years',
};

export default function CardDisplay({ card }: CardDisplayProps) {
  const [usedBenefits, setUsedBenefits] = useState<Set<string>>(
    () => new Set(card.usedBenefitIds ?? [])
  );

  const handleToggle = async (benefitId: string) => {
    const wasUsed = usedBenefits.has(benefitId);

    setUsedBenefits((prev) => {
      const next = new Set(prev);
      if (wasUsed) {
        next.delete(benefitId);
      } else {
        next.add(benefitId);
      }
      return next;
    });

    if (!card.userCardId) return;

    try {
      await toggleBenefitUsage(card.userCardId, benefitId);
    } catch (error) {
      console.error('Failed to toggle benefit:', error);
      setUsedBenefits((prev) => {
        const reverted = new Set(prev);
        if (wasUsed) {
          reverted.add(benefitId);
        } else {
          reverted.delete(benefitId);
        }
        return reverted;
      });
    }
  };

  // Group benefits by reset_interval
  const groupedBenefits = card.benefits.reduce<Record<string, Benefit[]>>((acc, benefit) => {
    const key = benefit.reset_interval;
    if (!acc[key]) acc[key] = [];
    acc[key].push(benefit);
    return acc;
  }, {});

  // Sort groups in logical frequency order (any unexpected intervals go at the end)
  const sortedIntervals = Object.keys(groupedBenefits).sort((a, b) => {
    const indexA = INTERVAL_ORDER.indexOf(a);
    const indexB = INTERVAL_ORDER.indexOf(b);
    return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
  });

  return (
    <div className="w-full max-w-md p-4 sm:p-6 bg-gray-50 border border-gray-200 rounded-xl shadow-md">
      <div className="mb-4 sm:mb-5 border-b border-gray-200 pb-3 sm:pb-4">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{card.issuer}</p>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight mt-1">{card.name}</h2>
        <p className="mt-1.5 text-xs sm:text-sm font-medium text-gray-600">
          Annual Fee: ${card.annual_fee}
        </p>
      </div>

      <div className="space-y-4">
        {sortedIntervals.map((interval) => (
          <div key={interval}>
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-1">
              {INTERVAL_LABELS[interval] ?? interval}
            </h3>
            <div className="space-y-2">
              {groupedBenefits[interval].map((benefit) => (
                <BenefitItem
                  key={benefit.id}
                  benefit={benefit}
                  isUsed={usedBenefits.has(benefit.id)}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}