'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@prisma/client';
import { saveWalletSelections } from '../actions/wallet';

interface WalletManagerProps {
  allCards: Card[];
  initialOwnedIds: string[];
  userId: string;
}

type StatusMessage = {
  type: 'success' | 'error';
  text: string;
} | null;

export default function WalletManager({ allCards, initialOwnedIds }: WalletManagerProps) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(initialOwnedIds));
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<StatusMessage>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const toggleCard = (cardId: string) => {
    setStatus(null);
    const next = new Set(selectedIds);
    if (next.has(cardId)) {
      next.delete(cardId);
    } else {
      next.add(cardId);
    }
    setSelectedIds(next);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setStatus(null);
    try {
      await saveWalletSelections(Array.from(selectedIds));
      setStatus({ type: 'success', text: 'Wallet saved! Taking you back to your cards...' });
      timeoutRef.current = setTimeout(() => {
        setIsSaving(false);
        setStatus(null);
        router.push('/');
      }, 800);
    } catch (error) {
      console.error('Failed to save wallet:', error);
      setStatus({ type: 'error', text: 'Could not save your wallet. Please try again.' });
      setIsSaving(false);
    }
  };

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
        {allCards.map((card) => (
          <label
            key={card.id}
            className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
          >
            <input
              type="checkbox"
              className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              checked={selectedIds.has(card.id)}
              onChange={() => toggleCard(card.id)}
            />
            <div className="ml-4">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{card.issuer}</p>
              <p className="text-base sm:text-lg font-medium text-gray-900">{card.name}</p>
            </div>
          </label>
        ))}
      </div>

      <button
        onClick={handleSave}
        disabled={isSaving}
        className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer"
      >
        {isSaving ? 'Saving...' : 'Save Wallet'}
      </button>
    </div>
  );
}