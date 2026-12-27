'use client';

import { useState } from 'react';
import DesktopView from './DesktopView';
import MobileView from './MobileView';
import SavingsBanner from './SavingsBanner';
import { Card } from './CardDisplay';
import { updateBenefitUsage } from '@/app/actions/benefits';

interface WalletDashboardProps {
  cards: Card[];
  userName?: string | null;
  currentYear: number;
}

function getCardKey(card: Card): string {
  return card.userCardId ?? card.id;
}

export default function WalletDashboard({
  cards,
  userName,
  currentYear,
}: WalletDashboardProps) {
  const [usageByCard, setUsageByCard] = useState<Record<string, Record<string, number>>>(
    () => {
      const initial: Record<string, Record<string, number>> = {};
      for (const card of cards) {
        initial[getCardKey(card)] = card.benefitUsageCounts ?? {};
      }
      return initial;
    }
  );

  const [currentYearUsageByCard, setCurrentYearUsageByCard] = useState<
    Record<string, Record<string, number>>
  >(() => {
    const initial: Record<string, Record<string, number>> = {};
    for (const card of cards) {
      initial[getCardKey(card)] = card.currentYearUsageCounts ?? {};
    }
    return initial;
  });

  const [savedByCard, setSavedByCard] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const card of cards) {
      initial[getCardKey(card)] = card.yearSaved ?? 0;
    }
    return initial;
  });

  const handleUpdateBenefit = async (
    cardKey: string,
    benefitId: string,
    action: 'add' | 'remove'
  ) => {
    const card = cards.find((c) => getCardKey(c) === cardKey);
    if (!card) return;

    const benefit = card.benefits.find((b) => b.id === benefitId);
    if (!benefit) return;

    const maxUses = Math.max(1, benefit.max_uses ?? 1);
    const currentCount = usageByCard[cardKey]?.[benefitId] ?? 0;

    if (action === 'add' && currentCount >= maxUses) return;
    if (action === 'remove' && currentCount <= 0) return;

    const delta = action === 'add' ? 1 : -1;
    const perUseValue = Math.round(benefit.monetary_value / maxUses);
    const currentYearCount = currentYearUsageByCard[cardKey]?.[benefitId] ?? 0;

    // Adding logs a usage dated today (currentYear). Removing deletes the most
    // recent usage first, reducing currentYear savings only if one was logged this year.
    const yearCountDelta = action === 'add' ? 1 : currentYearCount > 0 ? -1 : 0;
    const dollarDelta = yearCountDelta * perUseValue;

    setUsageByCard((prev) => ({
      ...prev,
      [cardKey]: {
        ...(prev[cardKey] ?? {}),
        [benefitId]: Math.min(
          maxUses,
          Math.max(0, (prev[cardKey]?.[benefitId] ?? 0) + delta)
        ),
      },
    }));

    if (yearCountDelta !== 0) {
      setCurrentYearUsageByCard((prev) => ({
        ...prev,
        [cardKey]: {
          ...(prev[cardKey] ?? {}),
          [benefitId]: Math.max(0, (prev[cardKey]?.[benefitId] ?? 0) + yearCountDelta),
        },
      }));

      setSavedByCard((prev) => ({
        ...prev,
        [cardKey]: Math.max(0, (prev[cardKey] ?? 0) + dollarDelta),
      }));
    }

    if (!card.userCardId) return;

    try {
      await updateBenefitUsage(card.userCardId, benefitId, action);
    } catch (error) {
      console.error('Failed to update benefit usage:', error);
      setUsageByCard((prev) => ({
        ...prev,
        [cardKey]: {
          ...(prev[cardKey] ?? {}),
          [benefitId]: Math.min(
            maxUses,
            Math.max(0, (prev[cardKey]?.[benefitId] ?? 0) - delta)
          ),
        },
      }));

      if (yearCountDelta !== 0) {
        setCurrentYearUsageByCard((prev) => ({
          ...prev,
          [cardKey]: {
            ...(prev[cardKey] ?? {}),
            [benefitId]: Math.max(0, (prev[cardKey]?.[benefitId] ?? 0) - yearCountDelta),
          },
        }));

        setSavedByCard((prev) => ({
          ...prev,
          [cardKey]: Math.max(0, (prev[cardKey] ?? 0) - dollarDelta),
        }));
      }
    }
  };

  const liveCards: Card[] = cards.map((card) => {
    const key = getCardKey(card);
    return {
      ...card,
      benefitUsageCounts: usageByCard[key] ?? card.benefitUsageCounts ?? {},
      currentYearUsageCounts:
        currentYearUsageByCard[key] ?? card.currentYearUsageCounts ?? {},
      yearSaved: savedByCard[key] ?? card.yearSaved ?? 0,
    };
  });

  const totalSaved = liveCards.reduce((sum, card) => sum + (card.yearSaved ?? 0), 0);
  const totalAnnualFees = liveCards.reduce((sum, card) => sum + card.annual_fee, 0);

  const banner = (
    <SavingsBanner
      totalSaved={totalSaved}
      totalAnnualFees={totalAnnualFees}
      currentYear={currentYear}
    />
  );

  return (
    <>
      <div className="mx-auto mb-4 hidden w-full max-w-5xl md:block">{banner}</div>
      <DesktopView
        cards={liveCards}
        userName={userName}
        onUpdateBenefit={handleUpdateBenefit}
      />
      <MobileView
        cards={liveCards}
        userName={userName}
        savingsBanner={banner}
        onUpdateBenefit={handleUpdateBenefit}
      />
    </>
  );
}
