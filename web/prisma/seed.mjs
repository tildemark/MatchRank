import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const defaultPinHash = await bcrypt.hash('1234', 10);

  const players = [
    { name: 'Alex Rivera', username: 'arivera', role: 'ADMIN', country: 'Philippines', region: 'Metro Manila', city: 'Mandaluyong', community: 'Brgy. Highway Hills' },
    { name: 'Maya Chen', username: 'mchen', role: 'USER', country: 'Philippines', region: 'Metro Manila', city: 'Mandaluyong', community: 'Brgy. Highway Hills' },
    { name: 'Liam Cruz', username: 'lcruz', role: 'USER', country: 'Philippines', region: 'Metro Manila', city: 'Pasig', community: 'Brgy. Kapitolyo' },
    { name: 'Sofia Reyes', username: 'sreyes', role: 'USER', country: 'Philippines', region: 'Metro Manila', city: 'Makati', community: 'Brgy. Poblacion' },
    { name: 'Noah Patel', username: 'npatel', role: 'USER', country: 'Philippines', region: 'Metro Manila', city: 'Pasig', community: 'Brgy. Kapitolyo' },
  ];

  const userMap = new Map();
  for (const p of players) {
    const user = await prisma.user.upsert({
      where: { username: p.username },
      update: { country: p.country, region: p.region, city: p.city, community: p.community },
      create: {
        name: p.name,
        username: p.username,
        role: p.role,
        country: p.country,
        region: p.region,
        city: p.city,
        community: p.community,
        pinHash: defaultPinHash,
      },
    });
    userMap.set(p.username, user);
  }

  const seededVariants = [
    { game: 'BILLIARDS', variant: '8_BALL' },
    { game: 'BILLIARDS', variant: '9_BALL' },
    { game: 'BILLIARDS', variant: 'SNOOKER' },
    { game: 'BADMINTON', variant: 'SINGLES' },
    { game: 'BADMINTON', variant: 'DOUBLES' },
    { game: 'DARTS', variant: '501' },
    { game: 'CHESS', variant: 'BLITZ' },
    { game: 'TENNIS', variant: 'SINGLES' },
    { game: 'PICKLEBALL', variant: 'SINGLES' },
    { game: 'PICKLEBALL', variant: 'DOUBLES' },
  ];

  let idx = 0;
  for (const [username, user] of userMap.entries()) {
    for (const { game, variant } of seededVariants) {
      const elo = 1240 + ((idx * 37 + game.length * 13) % 240);
      await prisma.rating.upsert({
        where: {
          userId_game_variant_mode: {
            userId: user.id,
            game,
            variant,
            mode: 'RANKED',
          },
        },
        update: {},
        create: {
          userId: user.id,
          game,
          variant,
          mode: 'RANKED',
          elo,
          peakElo: elo + 25,
          gamesPlayed: 10,
          wins: 6,
          losses: 4,
          currentStreak: username === 'arivera' ? 3 : 1,
          maxStreak: 4,
        },
      });
    }
    idx++;
  }

  const existingVenue = await prisma.venue.findFirst({ where: { name: 'Metro Sports & Billiards Hub' } });
  if (!existingVenue) {
    await prisma.venue.create({
      data: {
        name: 'Metro Sports & Billiards Hub',
        address: '120 Pioneer St, Mandaluyong, Metro Manila',
        latitude: 14.5736,
        longitude: 121.0558,
        description: 'Indoor badminton, pickleball courts, billiards tables, darts oches, and chess lounge.',
        createdById: userMap.get('arivera').id,
        courts: {
          create: [
            { name: 'Table 1 (8-Ball)', game: 'BILLIARDS', status: 'AVAILABLE' },
            { name: 'Table 2 (Snooker)', game: 'BILLIARDS', status: 'AVAILABLE' },
            { name: 'Court 1', game: 'BADMINTON', status: 'AVAILABLE' },
            { name: 'Pickleball Court A', game: 'PICKLEBALL', status: 'AVAILABLE' },
            { name: 'Oche 1', game: 'DARTS', status: 'AVAILABLE' },
            { name: 'Board 1', game: 'CHESS', status: 'AVAILABLE' },
          ],
        },
      },
    });
  }

  console.log('MatchRank database seeded successfully (default PIN for seeded users: 1234).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
