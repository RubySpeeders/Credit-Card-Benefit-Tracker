import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import cardsData from '../src/app/data/cards.json';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Start seeding...');

  for (const card of cardsData) {
    await prisma.card.upsert({
      where: { id: card.id },
      update: {
        name: card.name,
        issuer: card.issuer,
        annual_fee: card.annual_fee,
      },
      create: {
        id: card.id,
        name: card.name,
        issuer: card.issuer,
        annual_fee: card.annual_fee,
      },
    });

    for (const benefit of card.benefits) {
      await prisma.benefit.upsert({
        where: { id: benefit.id },
        update: {
          title: benefit.title,
          monetary_value: benefit.monetary_value,
          reset_interval: benefit.reset_interval,
          description: benefit.description,
        },
        create: {
          id: benefit.id,
          card_id: card.id,
          title: benefit.title,
          monetary_value: benefit.monetary_value,
          reset_interval: benefit.reset_interval,
          description: benefit.description,
        },
      });
    }

    console.log(`Upserted card: ${card.name} (${card.benefits.length} benefits)`);
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
