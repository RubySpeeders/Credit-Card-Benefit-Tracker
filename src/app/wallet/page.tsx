import { Suspense } from 'react';
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import WalletManager from './WalletManager';
import Loading from './loading';
import { ensureUserInDb } from '@/lib/ensure-user';

async function WalletDataFetcher() {
  await ensureUserInDb;

  const user = await currentUser();

  if (!user) {
    redirect('/');
  }

  const rawCards = await prisma.card.findMany({
    orderBy: [{ issuer: 'asc' }, { name: 'asc' }],
    include: {
      benefits: {
        where: { reset_interval: 'anniversary' },
        select: { id: true },
      },
    },
  });

  const allCards = rawCards.map(({ benefits, ...card }) => ({
    ...card,
    hasAnniversaryBenefit: benefits.length > 0,
  }));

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
    <main className="min-h-screen bg-gray-100 px-4 py-8 font-sans sm:py-12">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 sm:mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Manage Wallet
          </h1>
          <p className="mt-2 text-sm text-gray-600 sm:text-base">
            Select the cards you own and set their renewal month so anniversary perks
            reset on schedule.
          </p>
        </header>

        <Suspense fallback={<Loading />}>
          <WalletDataFetcher />
        </Suspense>
      </div>
    </main>
  );
}
