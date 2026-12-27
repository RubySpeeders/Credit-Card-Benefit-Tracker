'use client';

import { useRef, useState } from 'react';
import CardDisplay, { Card } from './CardDisplay';

interface MobileViewProps {
  cards: Card[];
  userName?: string | null;
  savingsBanner?: React.ReactNode;
  onUpdateBenefit?: (
    cardKey: string,
    benefitId: string,
    action: 'add' | 'remove'
  ) => void;
}

function getCardKey(card: Card): string {
  return card.userCardId ?? card.id;
}

export default function MobileView({
  cards,
  userName,
  savingsBanner,
  onUpdateBenefit,
}: MobileViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!cards || cards.length === 0) return null;

  const safeIndex = Math.min(activeIndex, cards.length - 1);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIndex = Math.round(el.scrollLeft / el.clientWidth);
    if (nextIndex !== activeIndex) {
      setActiveIndex(nextIndex);
    }
  };

  const scrollToCard = (index: number) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      left: index * el.clientWidth,
      behavior: 'smooth',
    });
  };

  return (
    <div className="flex w-full flex-col md:hidden">
      {/* Slim Single-Line Greeting + Card Dots */}
      {(userName || cards.length > 1) && (
        <div className="mb-2.5 flex justify-center px-4">
          <div className="flex w-full max-w-md items-center justify-between gap-2">
            <p className="truncate text-base font-bold text-gray-900">
              {userName ? `Hello, ${userName}` : 'All Cards'}
            </p>

            {cards.length > 1 && (
              <div
                className="flex shrink-0 items-center gap-1.5"
                aria-label={`Card ${safeIndex + 1} of ${cards.length}`}
              >
                {cards.map((card, idx) => (
                  <button
                    key={getCardKey(card)}
                    type="button"
                    onClick={() => scrollToCard(idx)}
                    aria-label={`View ${card.name}`}
                    className={`h-1.5 cursor-pointer rounded-full transition-all ${
                      idx === safeIndex ? 'w-4 bg-blue-600' : 'w-1.5 bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Annual Savings Banner */}
      {/* {savingsBanner && (
        <div className="mb-3 flex justify-center px-4">
          <div className="w-full max-w-md">{savingsBanner}</div>
        </div>
      )} */}

      {/* Carousel Wrapper with Edge Swipe Arrows */}
      <div className="relative w-full">
        {cards.length > 1 && safeIndex > 0 && (
          <button
            type="button"
            onClick={() => scrollToCard(safeIndex - 1)}
            aria-label="Previous card"
            className="absolute top-10 left-1 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/95 text-gray-600 shadow-md backdrop-blur-sm transition active:scale-95"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
        )}

        {cards.length > 1 && safeIndex < cards.length - 1 && (
          <button
            type="button"
            onClick={() => scrollToCard(safeIndex + 1)}
            aria-label="Next card"
            className="absolute top-10 right-1 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/95 text-gray-600 shadow-md backdrop-blur-sm transition active:scale-95"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        )}

        {/* Swipeable Snap Container */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex w-full snap-x snap-mandatory scrollbar-none overflow-x-auto pb-6 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card) => {
            const cardKey = getCardKey(card);

            return (
              <div
                key={cardKey}
                className="flex w-full flex-none snap-center justify-center px-4"
              >
                <CardDisplay
                  card={card}
                  onUpdateBenefit={
                    onUpdateBenefit
                      ? (benefitId, action) => onUpdateBenefit(cardKey, benefitId, action)
                      : undefined
                  }
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
