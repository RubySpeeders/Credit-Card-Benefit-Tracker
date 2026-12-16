import { Suspense } from 'react';
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import WalletManager from './WalletManager';
import Loading from './Loading';
import { ensureUserInDb } from '@/lib/ensure-user';

async function WalletDataFetcher() {
  await ensureUserInDb;

  const user = await currentUser();

  if (!user) {
    redirect('/');
  }

  const allCards = await prisma.card.findMany({
    orderBy: { issuer: 'asc' },
  });

  const userCards = await prisma.userCard.findMany({
    where: { user_id: user.id },
    select: { card_id: true, open_date: true },
  });

  const initialOwnedCards = userCards.map((uc) => ({
    cardId: uc.card_id,
    anniversaryMonth: uc.open_date.getUTCMonth(),
  }));

  return (
    <WalletManager
      allCards={allCards}
      initialOwnedCards={initialOwnedCards}
      userId={user.id}
    />
  );
}

export default function WalletPage() {
  return (
    <main className="min-h-screen bg-gray-100 py-8 sm:py-12 px-4 font-sans">
      <div className="max-w-3xl mx-auto">
        <header className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Manage Wallet
          </h1>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Select the cards you own and set their renewal month so anniversary perks reset on schedule.
          </p>
        </header>

        <Suspense fallback={<Loading />}>
          <WalletDataFetcher />
        </Suspense>
      </div>
    </main>
  );
}