'use client';

import { useState } from 'react';
import CardDisplay, { Card } from './CardDisplay';

interface DesktopViewProps {
  cards: Card[];
  userName?: string | null;
}

export default function DesktopView({ cards, userName }: DesktopViewProps) {
  const [selectedCardId, setSelectedCardId] = useState(cards[0]?.id);

  const selectedCard = cards.find((c) => c.id === selectedCardId) || cards[0];

  if (!cards || cards.length === 0) return null;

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
          {cards.map((card) => (
            <button
              key={card.id}
              onClick={() => setSelectedCardId(card.id)}
              className={`w-full cursor-pointer rounded-lg px-4 py-3 text-left transition-colors ${
                selectedCardId === card.id
                  ? 'bg-blue-100 font-medium text-blue-900'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <div className="text-xs tracking-wider text-gray-500 uppercase">
                {card.issuer}
              </div>
              <div className="truncate font-medium">{card.name}</div>
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex w-2/3 items-start justify-center bg-slate-50 p-8">
        {selectedCard && <CardDisplay key={selectedCard.id} card={selectedCard} />}
      </div>
    </div>
  );
}
