'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getPeriodStart } from '@/lib/reset-periods';

export async function toggleBenefitUsage(userCardId: string, benefitId: string) {
  // Verify the user is signed in
  const { userId } = await auth();
  if (!userId) {
    throw new Error('Unauthorized');
  }

  // Confirm this UserCard belongs to the signed-in user
  const userCard = await prisma.userCard.findFirst({
    where: {
      id: userCardId,
      user_id: userId,
    },
  });

  if (!userCard) {
    throw new Error('Card not found in your wallet');
  }

  // Confirm the benefit belongs to that card and grab its value & interval
  const benefit = await prisma.benefit.findFirst({
    where: {
      id: benefitId,
      card_id: userCard.card_id,
    },
  });

  if (!benefit) {
    throw new Error('Benefit not found for this card');
  }

  // Find the start of the current reset window for this specific benefit
  const now = new Date();
  const periodStart = getPeriodStart(
    benefit.reset_interval,
    userCard.open_date,
    now
  );

  // Check if a usage record exists in the current period
  const existingUsage = await prisma.userBenefitUsage.findFirst({
    where: {
      user_card_id: userCardId,
      benefit_id: benefitId,
      used_date: {
        gte: periodStart,
      },
    },
  });

  if (existingUsage) {
    // Remove usage row(s) from the current period only, keeping historical rows intact
    await prisma.userBenefitUsage.deleteMany({
      where: {
        user_card_id: userCardId,
        benefit_id: benefitId,
        used_date: {
          gte: periodStart,
        },
      },
    });
    revalidatePath('/');
    return { used: false };
  }

  await prisma.userBenefitUsage.create({
    data: {
      user_card_id: userCardId,
      benefit_id: benefitId,
      used_date: now,
      amount_saved: benefit.monetary_value,
    },
  });

  revalidatePath('/');
  return { used: true };
}