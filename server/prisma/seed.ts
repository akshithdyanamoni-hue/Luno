import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const games = [
    {
      slug: 'ludo',
      name: 'Ludo',
      minPlayers: 2,
      maxPlayers: 4,
    },
    {
      slug: 'uno',
      name: 'UNO',
      minPlayers: 2,
      maxPlayers: 10,
    },
  ];

  for (const game of games) {
    await prisma.game.upsert({
      where: { slug: game.slug },
      update: {
        name: game.name,
        minPlayers: game.minPlayers,
        maxPlayers: game.maxPlayers,
        isActive: true,
      },
      create: game,
    });
  }

  console.log('Ludo and UNO added successfully!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
