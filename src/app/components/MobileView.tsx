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
    <div className="flex md:hidden flex-col w-full">
      {/* Slim Single-Line Greeting + Card Dots */}
      {(userName || cards.length > 1) && (
        <div className="mb-2.5 px-4 flex items-center justify-between gap-2">
          <p className="text-base font-bold text-gray-900 truncate">
            {userName ? `Hello, ${userName}` : 'All Cards'}
          </p>

          {cards.length > 1 && (
            <div
              className="flex items-center gap-1.5 shrink-0"
              aria-label={`Card ${safeIndex + 1} of ${cards.length}`}
            >
              {cards.map((card, idx) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => scrollToCard(idx)}
                  aria-label={`View ${card.name}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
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
          className="flex overflow-x-auto snap-x snap-mandatory pb-6 w-full scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card) => (
            <div
              key={card.id}
              className="w-full flex-none snap-center px-4 flex justify-center"
            >
              <CardDisplay card={card} />
            </div>
          ))}
        </div>
      </div>
  );
}