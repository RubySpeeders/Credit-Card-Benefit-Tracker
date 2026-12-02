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

export default function CardDisplay({ card }: CardDisplayProps) {
  const [usedBenefits, setUsedBenefits] = useState<Set<string>>(
    () => new Set(card.usedBenefitIds ?? [])
  );

  const handleToggle = async (benefitId: string) => {
    const wasUsed = usedBenefits.has(benefitId);

    // Optimistically update the UI immediately
    setUsedBenefits((prev) => {
      const next = new Set(prev);
      if (wasUsed) {
        next.delete(benefitId);
      } else {
        next.add(benefitId);
      }
      return next;
    });

    // If signed out (preview mode), stop here
    if (!card.userCardId) return;

    // Persist to Postgres; revert if the request fails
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

  return (
    <div className="w-full max-w-md p-6 bg-gray-50 border border-gray-200 rounded-xl shadow-md">
      <div className="mb-6 border-b border-gray-200 pb-4">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{card.issuer}</p>
        <h2 className="text-xl font-bold text-gray-900 leading-tight mt-1">{card.name}</h2>
        <p className="mt-2 text-sm font-medium text-gray-700">Annual Fee: ${card.annual_fee}</p>
      </div>

      <div className="space-y-4">
        {card.benefits.map((benefit) => (
          <BenefitItem
            key={benefit.id}
            benefit={benefit}
            isUsed={usedBenefits.has(benefit.id)}
            onToggle={handleToggle}
          />
        ))}
      </div>
    </div>
  );
}