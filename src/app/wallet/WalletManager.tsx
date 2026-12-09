'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@prisma/client';
import { saveWalletSelections, WalletSelection } from '../actions/wallet';

interface WalletManagerProps {
  allCards: Card[];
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
      const selections: WalletSelection[] = Array.from(selectedIds).map(
        (cardId) => ({
          cardId,
          anniversaryMonth: monthsByCard[cardId] ?? defaultMonth,
        })
      );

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
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      {status && (
        <div
          role="status"
          className={`mb-6 flex items-center justify-between rounded-lg border px-4 py-3 text-sm font-medium ${
            status.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span>{status.text}</span>
          {status.type === 'error' && (
            <button
              type="button"
              onClick={() => setStatus(null)}
              className="ml-4 text-red-600 hover:text-red-800 font-bold cursor-pointer"
              aria-label="Dismiss error"
            >
              ✕
            </button>
          )}
        </div>
      )}

      <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
        {allCards.map((card) => {
          const isSelected = selectedIds.has(card.id);
          const selectedMonth = monthsByCard[card.id] ?? defaultMonth;

          return (
            <div
              key={card.id}
              className={`border rounded-lg transition-colors ${
                isSelected
                  ? 'border-blue-300 bg-blue-50/20'
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <label className="flex items-center p-4 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500 shrink-0"
                  checked={isSelected}
                  onChange={() => toggleCard(card.id)}
                />
                <div className="ml-4 min-w-0">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    {card.issuer}
                  </p>
                  <p className="text-base sm:text-lg font-medium text-gray-900 leading-snug">
                    {card.name}
                  </p>
                </div>
              </label>

              {isSelected && (
  <div className="mx-4 pt-2.5 pb-3.5 pl-9 border-t border-gray-200/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
    <label
      htmlFor={`anniversary-${card.id}`}
      className="text-xs sm:text-sm font-medium text-gray-600"
    >
      Anniversary / renewal month
    </label>

    <div className="relative w-full sm:w-44">
      <select
        id={`anniversary-${card.id}`}
        value={selectedMonth}
        onChange={(e) => updateMonth(card.id, Number(e.target.value))}
        className="w-full appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 py-1.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
      >
        {MONTH_NAMES.map((monthName, index) => (
          <option key={monthName} value={index}>
            {monthName}
          </option>
        ))}
      </select>

      {/* Custom Caret — adjust right-3 to nudge it closer or further from the border */}
      <svg
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"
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
        className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer"
      >
        {isSaving ? 'Saving...' : 'Save Wallet'}
      </button>
    </div>
  );
}