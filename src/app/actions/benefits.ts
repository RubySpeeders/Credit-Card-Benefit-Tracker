'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';

export async function toggleBenefitUsage(userCardId: string, benefitId: string) {
  // 1. Verify the user is signed in
  const { userId } = await auth();
  if (!userId) {
    throw new Error('Unauthorized');
  }

  // 2. Confirm this UserCard belongs to the signed-in user
  const userCard = await prisma.userCard.findFirst({
    where: {
      id: userCardId,
      user_id: userId,
    },
  });

  if (!userCard) {
    throw new Error('Card not found in your wallet');
  }

  // 3. Confirm the benefit belongs to that card and grab its value on the server
  const benefit = await prisma.benefit.findFirst({
    where: {
      id: benefitId,
      card_id: userCard.card_id,
    },
  });

  if (!benefit) {
    throw new Error('Benefit not found for this card');
  }

  // 4. Toggle: if a usage record already exists, delete it; otherwise create it
  const existingUsage = await prisma.userBenefitUsage.findFirst({
    where: {
      user_card_id: userCardId,
      benefit_id: benefitId,
    },
  });

  if (existingUsage) {
    await prisma.userBenefitUsage.delete({
      where: { id: existingUsage.id },
    });
    revalidatePath('/');
    return { used: false };
  }

  await prisma.userBenefitUsage.create({
    data: {
      user_card_id: userCardId,
      benefit_id: benefitId,
      used_date: new Date(),
      amount_saved: benefit.monetary_value,
    },
  });

  revalidatePath('/');
  return { used: true };
}