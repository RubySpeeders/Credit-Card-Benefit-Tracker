'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@prisma/client';
import { saveWalletSelections, WalletSelection } from '../actions/wallet';

export type WalletCard = Card & {
  hasAnniversaryBenefit: boolean;
};

interface WalletManagerProps {
  allCards: WalletCard[];
  initialOwnedCards: WalletSelection[];
  userId?: string;
}

type StatusMessage = {
  type: 'success' | 'error';
  text: string;
} | null;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export default function WalletManager({
  allCards,
  initialOwnedCards,
}: WalletManagerProps) {
  const router = useRouter();
  const redirectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const defaultMonth = new Date().getUTCMonth();

  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(initialOwnedCards.map((c) => c.cardId))
  );

  const [monthsByCard, setMonthsByCard] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const item of initialOwnedCards) {
      initial[item.cardId] = item.anniversaryMonth;
    }
    return initial;
  });

  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<StatusMessage>(null);

  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, []);

  const toggleCard = (cardId: string) => {
    setStatus(null);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(cardId)) {
        next.delete(cardId);
      } else {
        next.add(cardId);
      }
      return next;
    });

    setMonthsByCard((prev) =>
      prev[cardId] !== undefined ? prev : { ...prev, [cardId]: defaultMonth }
    );
  };

  const updateMonth = (cardId: string, month: number) => {
    setStatus(null);
    setMonthsByCard((prev) => ({
      ...prev,
      [cardId]: month,
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setStatus(null);

    try {
      const selections: WalletSelection[] = Array.from(selectedIds).map((cardId) => ({
        cardId,
        anniversaryMonth: monthsByCard[cardId] ?? defaultMonth,
      }));

      await saveWalletSelections(selections);
      setIsSaving(false);
      setStatus({
        type: 'success',
        text: 'Wallet saved! Taking you back to your cards...',
      });

      redirectTimeoutRef.current = setTimeout(() => {
        setStatus(null);
        router.push('/');
      }, 800);
    } catch (error) {
      console.error('Failed to save wallet:', error);
      setStatus({
        type: 'error',
        text: 'Could not save your wallet. Please try again.',
      });
      setIsSaving(false);
    }
  };

  const isRedirecting = status?.type === 'success';

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      {status && (
        <div
          role="status"
          className={`mb-6 flex items-center justify-between rounded-lg border px-4 py-3 text-sm font-medium ${
            status.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          <span>{status.text}</span>
          {status.type === 'error' && (
            <button
              type="button"
              onClick={() => setStatus(null)}
              className="ml-4 cursor-pointer font-bold text-red-600 hover:text-red-800"
              aria-label="Dismiss error"
            >
              ✕
            </button>
          )}
        </div>
      )}

      <div className="mb-6 space-y-3 sm:mb-8 sm:space-y-4">
        {allCards.map((card) => {
          const isSelected = selectedIds.has(card.id);
          const selectedMonth = monthsByCard[card.id] ?? defaultMonth;

          return (
            <div
              key={card.id}
              className={`rounded-lg border transition-colors ${
                isSelected
                  ? 'border-blue-300 bg-blue-50/20'
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <label className="flex cursor-pointer items-center p-4">
                <input
                  type="checkbox"
                  className="h-5 w-5 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  checked={isSelected}
                  onChange={() => toggleCard(card.id)}
                />
                <div className="ml-4 min-w-0">
                  <p className="text-xs font-bold tracking-wider text-gray-500 uppercase">
                    {card.issuer}
                  </p>
                  <p className="text-base leading-snug font-medium text-gray-900 sm:text-lg">
                    {card.name}
                  </p>
                </div>
              </label>

              {isSelected && card.hasAnniversaryBenefit && (
                <div className="mx-4 flex flex-col gap-2 border-t border-gray-200/70 pt-2.5 pb-3.5 pl-9 sm:flex-row sm:items-center sm:justify-between">
                  <label
                    htmlFor={`anniversary-${card.id}`}
                    className="text-xs font-medium text-gray-600 sm:text-sm"
                  >
                    Anniversary / renewal month
                  </label>

                  <div className="relative w-full sm:w-44">
                    <select
                      id={`anniversary-${card.id}`}
                      value={selectedMonth}
                      onChange={(e) => updateMonth(card.id, Number(e.target.value))}
                      className="w-full cursor-pointer appearance-none rounded-md border border-gray-300 bg-white py-1.5 pr-9 pl-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    >
                      {MONTH_NAMES.map((monthName, index) => (
                        <option key={monthName} value={index}>
                          {monthName}
                        </option>
                      ))}
                    </select>

                    <svg
                      className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gray-500"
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
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={isSaving || isRedirecting}
        className="w-full cursor-pointer rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
      >
        {isSaving ? 'Saving...' : 'Save Wallet'}
      </button>
    </div>
  );
}
