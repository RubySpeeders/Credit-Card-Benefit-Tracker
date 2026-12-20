import { Suspense } from 'react';
import Link from 'next/link';
import { currentUser, type User } from '@clerk/nextjs/server';
import DesktopView from '../app/components/DesktopView';
import MobileView from '../app/components/MobileView';
import Loading from './wallet/loading';
import { prisma } from '@/lib/prisma';
import { getPeriodStart } from '@/lib/reset-periods';

function getDisplayName(user: User): string {
  if (user.firstName) return user.firstName;
  if (user.username) return user.username;

  const primaryEmail =
    user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ??
    user.emailAddresses[0]?.emailAddress;

  if (primaryEmail) {
    return primaryEmail.split('@')[0].split('+')[0];
  }

  return 'there';
}

async function DashboardContent() {
  const user = await currentUser();

  // Signed-out visitor: show all cards as a preview
  if (!user) {
    const allCards = await prisma.card.findMany({
      include: { benefits: true },
      orderBy: { issuer: 'asc' },
    });

    return (
      <>
        <div className="mx-4 mb-3 max-w-2xl rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-center text-xs text-blue-800 sm:mx-auto sm:mb-6 sm:px-4 sm:py-3 sm:text-sm">
          Previewing all available cards. Sign in or sign up above to build your personal
          wallet.
        </div>
        <DesktopView cards={allCards} />
        <MobileView cards={allCards} />
      </>
    );
  }

  const userName = getDisplayName(user);

  // Signed-in user: fetch saved wallet cards + usage timestamps
  const userCards = await prisma.userCard.findMany({
    where: { user_id: user.id },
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

  // Signed-in user with no cards yet: show personalized empty state
  if (userCards.length === 0) {
    return (
      <div className="mx-4 mt-6 max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:mx-auto sm:mt-8">
        <h2 className="text-xl font-bold text-gray-900">
          Hello, {userName}! Your wallet is empty
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Pick the credit cards you own to start tracking their perks and credits.
        </p>
        <Link
          href="/wallet"
          className="mt-6 inline-block w-full rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 sm:w-auto"
        >
          Add Your Cards
        </Link>
      </div>
    );
  }

  const now = new Date();

  const cards = userCards.map((uc) => {
    const benefitUsageCounts: Record<string, number> = {};

    for (const benefit of uc.card.benefits) {
      const periodStart = getPeriodStart(benefit.reset_interval, uc.open_date, now);
      const count = uc.usages.filter(
        (usage) => usage.benefit_id === benefit.id && usage.used_date >= periodStart
      ).length;

      if (count > 0) {
        benefitUsageCounts[benefit.id] = Math.min(
          count,
          Math.max(1, benefit.max_uses ?? 1)
        );
      }
    }

    return {
      ...uc.card,
      userCardId: uc.id,
      benefitUsageCounts,
    };
  });

  return (
    <>
      <DesktopView cards={cards} userName={userName} />
      <MobileView cards={cards} userName={userName} />
    </>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 px-0 py-3 font-sans sm:px-4 sm:py-8">
      <div className="mx-auto max-w-7xl">
        <Suspense fallback={<Loading />}>
          <DashboardContent />
        </Suspense>
      </div>
    </main>
  );
}
