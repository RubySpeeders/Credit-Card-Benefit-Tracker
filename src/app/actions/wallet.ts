'use server';

import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function saveWalletSelections(selectedCardIds: string[]) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  const selectedSet = new Set(selectedCardIds);

  // Fetch the user's current wallet rows
  const existingUserCards = await prisma.userCard.findMany({
    where: { user_id: userId },
    select: { id: true, card_id: true },
  });

  const existingCardIds = new Set(existingUserCards.map((uc) => uc.card_id));

  // Figure out which cards were removed and which are newly added
  const userCardIdsToRemove = existingUserCards
    .filter((uc) => !selectedSet.has(uc.card_id))
    .map((uc) => uc.id);

  const cardIdsToAdd = Array.from(selectedSet).filter(
    (cardId) => !existingCardIds.has(cardId)
  );

  // Apply only the diff inside a single transaction
  if (userCardIdsToRemove.length > 0 || cardIdsToAdd.length > 0) {
    await prisma.$transaction(async (tx) => {
      if (userCardIdsToRemove.length > 0) {
        // Delete child usage rows first so Postgres doesn't throw a foreign-key error
        await tx.userBenefitUsage.deleteMany({
          where: { user_card_id: { in: userCardIdsToRemove } },
        });

        await tx.userCard.deleteMany({
          where: { id: { in: userCardIdsToRemove } },
        });
      }

      if (cardIdsToAdd.length > 0) {
        await tx.userCard.createMany({
          data: cardIdsToAdd.map((cardId) => ({
            user_id: userId,
            card_id: cardId,
            open_date: new Date(),
          })),
        });
      }
    });
  }

  revalidatePath('/wallet');
  revalidatePath('/');

  return { success: true };
}