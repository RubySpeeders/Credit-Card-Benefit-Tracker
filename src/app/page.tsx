import { Suspense } from 'react';
import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import DesktopView from '../app/components/DesktopView';
import MobileView from '../app/components/MobileView';
import { prisma } from '@/lib/prisma';
import { getPeriodStart } from '@/lib/reset-periods';

async function DashboardContent() {
  const { userId } = await auth();

  // Signed-out visitor: show all cards as a preview
  if (!userId) {
    const allCards = await prisma.card.findMany({
      include: { benefits: true },
      orderBy: { issuer: 'asc' },
    });

    return (
      <>
        <div className="mb-6 max-w-2xl mx-auto rounded-lg bg-blue-50 border border-blue-200 px-4 py-3 text-center text-sm text-blue-800">
          Previewing all available cards. Sign in or sign up above to build your personal wallet.
        </div>
        <DesktopView cards={allCards} />
        <MobileView cards={allCards} />
      </>
    );
  }

  // Signed-in user: fetch saved wallet cards + usage timestamps
  const userCards = await prisma.userCard.findMany({
    where: { user_id: userId },
    include: {
      card: {
        include: { benefits: true },
      },
      usages: {
        select: {
          benefit_id: true,
          used_date: true,
        },
      },
    },
    orderBy: {
      card: { issuer: 'asc' },
    },
  });

  // Signed-in user with no cards yet: show empty state
  if (userCards.length === 0) {
    return (
      <div className="max-w-md mx-auto mt-8 bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center">
        <h2 className="text-xl font-bold text-gray-900">Your wallet is empty</h2>
        <p className="mt-2 text-sm text-gray-600">
          Pick the credit cards you own to start tracking their perks and credits.
        </p>
        <Link
          href="/wallet"
          className="mt-6 inline-block w-full sm:w-auto bg-blue-600 text-white font-semibold text-sm px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add Your Cards
        </Link>
      </div>
    );
  }

  const now = new Date();

  const cards = userCards.map((uc) => {
    const usedBenefitIds = uc.card.benefits
      .filter((benefit) => {
        const periodStart = getPeriodStart(
          benefit.reset_interval,
          uc.open_date,
          now
        );
        return uc.usages.some(
          (usage) =>
            usage.benefit_id === benefit.id && usage.used_date >= periodStart
        );
      })
      .map((benefit) => benefit.id);

    return {
      ...uc.card,
      userCardId: uc.id,
      usedBenefitIds,
    };
  });

  return (
    <>
      <DesktopView cards={cards} />
      <MobileView cards={cards} />
    </>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 py-6 sm:py-10 px-4 font-sans">
      <div className="max-w-7xl mx-auto">
        <Suspense
          fallback={
            <div className="flex items-center justify-center min-h-100">
              <p className="text-gray-500 font-medium animate-pulse">Loading your wallet...</p>
            </div>
          }
        >
          <DashboardContent />
        </Suspense>
      </div>
    </main>
  );
}