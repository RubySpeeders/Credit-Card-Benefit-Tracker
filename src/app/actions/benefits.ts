'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getPeriodStart } from '@/lib/reset-periods';

export async function updateBenefitUsage(
  userCardId: string,
  benefitId: string,
  action: 'add' | 'remove'
) {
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
  const periodStart = getPeriodStart(benefit.reset_interval, userCard.open_date, now);
  const maxUses = Math.max(1, benefit.max_uses ?? 1);

  if (action === 'remove') {
    if (maxUses === 1) {
      await prisma.userBenefitUsage.deleteMany({
        where: {
          user_card_id: userCardId,
          benefit_id: benefitId,
          used_date: { gte: periodStart },
        },
      });
    } else {
      const latestUsage = await prisma.userBenefitUsage.findFirst({
        where: {
          user_card_id: userCardId,
          benefit_id: benefitId,
          used_date: { gte: periodStart },
        },
        orderBy: { used_date: 'desc' },
      });

      if (latestUsage) {
        await prisma.userBenefitUsage.deleteMany({
          where: { id: latestUsage.id },
        });
      }
    }

    revalidatePath('/');
    return { success: true };
  }

  // action === 'add': cap inserts in the current period at maxUses
  const currentCount = await prisma.userBenefitUsage.count({
    where: {
      user_card_id: userCardId,
      benefit_id: benefitId,
      used_date: { gte: periodStart },
    },
  });

  if (currentCount < maxUses) {
    const perUseValue = Math.round(benefit.monetary_value / maxUses);

    await prisma.userBenefitUsage.create({
      data: {
        user_card_id: userCardId,
        benefit_id: benefitId,
        used_date: now,
        amount_saved: perUseValue,
      },
    });
  }

  revalidatePath('/');
  return { success: true };
}
