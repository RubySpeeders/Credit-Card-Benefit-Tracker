'use client';

import { useRef, useState } from 'react';
import CardDisplay, { Card } from './CardDisplay';

interface MobileViewProps {
  cards: Card[];
  userName?: string | null;
}

export default function MobileView({ cards, userName }: MobileViewProps) {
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
        <div className="mb-2.5 flex items-center justify-between gap-2 px-4">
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
                  key={card.id}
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
      )}

      {/* Carousel Wrapper */}
      {/* Swipeable Snap Container */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex w-full snap-x snap-mandatory scrollbar-none overflow-x-auto pb-6 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {cards.map((card) => (
          <div
            key={card.id}
            className="flex w-full flex-none snap-center justify-center px-4"
          >
            <CardDisplay card={card} />
          </div>
        ))}
      </div>
    </div>
  );
}
