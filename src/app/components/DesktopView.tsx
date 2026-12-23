'use client';

import { useState } from 'react';
import CardDisplay, { Card } from './CardDisplay';

interface DesktopViewProps {
  cards: Card[];
  userName?: string | null;
  onUpdateBenefit?: (
    cardKey: string,
    benefitId: string,
    action: 'add' | 'remove'
  ) => void;
}

function getCardKey(card: Card): string {
  return card.userCardId ?? card.id;
}

export default function DesktopView({
  cards,
  userName,
  onUpdateBenefit,
}: DesktopViewProps) {
  const [selectedCardKey, setSelectedCardKey] = useState(() =>
    cards[0] ? getCardKey(cards[0]) : ''
  );

  if (!cards || cards.length === 0) return null;

  const selectedCard = cards.find((c) => getCardKey(c) === selectedCardKey) || cards[0];

  return (
    <div className="mx-auto hidden min-h-[500px] w-full max-w-5xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:flex">
      {/* Sidebar Navigation */}
      <div className="w-1/3 border-r border-gray-200 bg-gray-50 p-4">
        <div className="mb-4 px-2">
          {userName && (
            <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase">
              My Wallet
            </p>
          )}
          <h2 className="truncate text-lg font-bold text-gray-900">
            {userName ? `Hello, ${userName}` : 'My Wallet'}
          </h2>
        </div>

        <nav className="space-y-1">
          {cards.map((card) => {
            const cardKey = getCardKey(card);
            const isSelected = getCardKey(selectedCard) === cardKey;
            const cardSaved = card.yearSaved ?? 0;
            const isFeeCovered =
              card.annual_fee > 0 ? cardSaved >= card.annual_fee : cardSaved > 0;

            return (
              <button
                key={cardKey}
                type="button"
                onClick={() => setSelectedCardKey(cardKey)}
                className={`w-full cursor-pointer rounded-lg px-4 py-3 text-left transition-colors ${
                  isSelected
                    ? 'bg-blue-100 font-medium text-blue-900'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <div className="text-xs tracking-wider text-gray-500 uppercase">
                  {card.issuer}
                </div>
                <div className="truncate font-medium">{card.name}</div>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                  <span className="text-gray-500">
                    ${card.annual_fee.toLocaleString('en-US')}/yr
                  </span>
                  <span
                    className={
                      isFeeCovered
                        ? 'font-semibold text-green-700'
                        : cardSaved > 0
                          ? 'font-medium text-blue-700'
                          : 'text-gray-400'
                    }
                  >
                    ${cardSaved.toLocaleString('en-US')} saved
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex w-2/3 items-start justify-center bg-slate-50 p-8">
        {selectedCard && (
          <CardDisplay
            key={getCardKey(selectedCard)}
            card={selectedCard}
            onUpdateBenefit={
              onUpdateBenefit
                ? (benefitId, action) =>
                    onUpdateBenefit(getCardKey(selectedCard), benefitId, action)
                : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
