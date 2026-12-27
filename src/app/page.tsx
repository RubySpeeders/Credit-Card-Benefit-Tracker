import { Suspense } from 'react';
import Link from 'next/link';
import { currentUser, type User } from '@clerk/nextjs/server';
import WalletDashboard from './components/WalletDashboard';
import LandingPage from './components/LandingPage';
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

  // Signed-out visitor: show static landing page (zero DB queries)
  if (!user) {
    return <LandingPage />;
  }

  const userName = getDisplayName(user);

  // Signed-in user: fetch saved wallet cards + usage timestamps & saved amounts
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
          amount_saved: true,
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
  const currentYear = now.getUTCFullYear();
  const yearStart = new Date(Date.UTC(currentYear, 0, 1));

  const cards = userCards.map((uc) => {
    const benefitUsageCounts: Record<string, number> = {};
    const currentYearUsageCounts: Record<string, number> = {};

    for (const benefit of uc.card.benefits) {
      const periodStart = getPeriodStart(benefit.reset_interval, uc.open_date, now);
      const maxUses = Math.max(1, benefit.max_uses ?? 1);

      const activeUsages = uc.usages.filter(
        (usage) => usage.benefit_id === benefit.id && usage.used_date >= periodStart
      );

      if (activeUsages.length > 0) {
        benefitUsageCounts[benefit.id] = Math.min(activeUsages.length, maxUses);

        const activeThisYear = activeUsages.filter(
          (usage) => usage.used_date >= yearStart
        ).length;
        if (activeThisYear > 0) {
          currentYearUsageCounts[benefit.id] = Math.min(activeThisYear, maxUses);
        }
      }
    }

    const yearSaved = uc.usages
      .filter((usage) => usage.used_date >= yearStart)
      .reduce((sum, usage) => sum + usage.amount_saved, 0);

    return {
      ...uc.card,
      userCardId: uc.id,
      benefitUsageCounts,
      currentYearUsageCounts,
      yearSaved,
    };
  });

  const walletKey = cards.map((c) => c.userCardId).join(',');

  return (
    <WalletDashboard
      key={walletKey}
      cards={cards}
      userName={userName}
      currentYear={currentYear}
    />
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
