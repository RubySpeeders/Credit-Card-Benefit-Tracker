'use server';

import { auth, currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export type WalletSelection = {
  cardId: string;
  anniversaryMonth: number; // 0 = Jan ... 11 = Dec
};

function buildOpenDateFromMonth(
  anniversaryMonth: number,
  now: Date = new Date()
): Date {
  const month = Math.max(0, Math.min(11, Math.floor(anniversaryMonth)));
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth();

  // Store the most recent occurrence of that month on the 1st at 00:00 UTC
  const year = month <= currentMonth ? currentYear : currentYear - 1;
  return new Date(Date.UTC(year, month, 1));
}

async function syncClerkUserToDb(userId: string) {
  let email = `${userId}@clerk.local`;

  try {
    const clerkUser = await currentUser();
    const primaryEmail =
      clerkUser?.emailAddresses.find(
        (e) => e.id === clerkUser.primaryEmailAddressId
      )?.emailAddress ?? clerkUser?.emailAddresses[0]?.emailAddress;

    if (primaryEmail) {
      email = primaryEmail;
    }
  } catch (err) {
    console.warn('[syncClerkUserToDb] Falling back to placeholder email:', err);
  }

  // Clean up any stale test user row holding the same @unique email under an older Clerk ID
  const existingByEmail = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingByEmail && existingByEmail.id !== userId) {
    const staleCards = await prisma.userCard.findMany({
      where: { user_id: existingByEmail.id },
      select: { id: true },
    });
    const staleCardIds = staleCards.map((c) => c.id);

    await prisma.$transaction(async (tx) => {
      if (staleCardIds.length > 0) {
        await tx.userBenefitUsage.deleteMany({
          where: { user_card_id: { in: staleCardIds } },
        });
        await tx.userCard.deleteMany({
          where: { id: { in: staleCardIds } },
        });
      }
      await tx.user.delete({
        where: { id: existingByEmail.id },
      });
    });
  }

  await prisma.user.upsert({
    where: { id: userId },
    update: { email },
    create: {
      id: userId,
      email,
    },
  });

  console.log('[saveWalletSelections] Ensured user exists in DB:', userId);
}

export async function saveWalletSelections(selections: WalletSelection[]) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  // Guarantees the Clerk user exists in Local Dev, Vercel Preview, and Production DBs
  await syncClerkUserToDb(userId);

  const selectionMap = new Map(
    selections.map((s) => [s.cardId, s.anniversaryMonth])
  );

  // 1. Fetch the user's current wallet rows (including open_date)
  const existingUserCards = await prisma.userCard.findMany({
    where: { user_id: userId },
    select: { id: true, card_id: true, open_date: true },
  });

  const existingByCardId = new Map(
    existingUserCards.map((uc) => [uc.card_id, uc])
  );

  // 2. Compute removed cards, newly added cards, and existing cards with updated months
  const userCardIdsToRemove = existingUserCards
    .filter((uc) => !selectionMap.has(uc.card_id))
    .map((uc) => uc.id);

  const now = new Date();

  const cardsToAdd = selections.filter((s) => !existingByCardId.has(s.cardId));

  const cardsToUpdate = existingUserCards
    .filter((uc) => {
      const nextMonth = selectionMap.get(uc.card_id);
      return (
        nextMonth !== undefined && uc.open_date.getUTCMonth() !== nextMonth
      );
    })
    .map((uc) => ({
      id: uc.id,
      open_date: buildOpenDateFromMonth(selectionMap.get(uc.card_id)!, now),
    }));

  // 3. Apply changes inside a single transaction
  if (
    userCardIdsToRemove.length > 0 ||
    cardsToAdd.length > 0 ||
    cardsToUpdate.length > 0
  ) {
    await prisma.$transaction(async (tx) => {
      if (userCardIdsToRemove.length > 0) {
        await tx.userBenefitUsage.deleteMany({
          where: { user_card_id: { in: userCardIdsToRemove } },
        });

        await tx.userCard.deleteMany({
          where: { id: { in: userCardIdsToRemove } },
        });
      }

      if (cardsToAdd.length > 0) {
        await tx.userCard.createMany({
          data: cardsToAdd.map((s) => ({
            user_id: userId,
            card_id: s.cardId,
            open_date: buildOpenDateFromMonth(s.anniversaryMonth, now),
          })),
        });
      }

      for (const update of cardsToUpdate) {
        await tx.userCard.update({
          where: { id: update.id },
          data: { open_date: update.open_date },
        });
      }
    });
  }

  revalidatePath('/wallet');
  revalidatePath('/');

  return { success: true };
}