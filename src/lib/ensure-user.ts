import { currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function ensureUserInDb(userId: string) {
  let email = `${userId}@clerk.local`;

  try {
    const user = await currentUser();
    const clerkEmail =
      user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)
        ?.emailAddress ?? user?.emailAddresses[0]?.emailAddress;
    if (clerkEmail) {
      email = clerkEmail;
    }
  } catch (err) {
    console.warn('Could not fetch Clerk profile, using fallback email:', err);
  }

  const existingByEmail = await prisma.user.findUnique({
    where: { email },
  });

  if (existingByEmail && existingByEmail.id !== userId) {
    await prisma.$transaction([
      prisma.userBenefitUsage.deleteMany({
        where: { userCard: { user_id: existingByEmail.id } },
      }),
      prisma.userCard.deleteMany({
        where: { user_id: existingByEmail.id },
      }),
      prisma.user.delete({
        where: { id: existingByEmail.id },
      }),
    ]);
  }

  const synced = await prisma.user.upsert({
    where: { id: userId },
    update: { email },
    create: {
      id: userId,
      email,
    },
  });

  console.log('[ensureUserInDb] Synced user to local DB:', synced.id, synced.email);
  return synced;
}
