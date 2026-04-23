/* eslint-disable no-console */
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const colors = ['yellow', 'green', 'blue', 'purple'];
const difficulties = ['easy', 'medium', 'hard', 'tricky'];

function boardTemplate(idx) {
  const words = Array.from({ length: 16 }, (_, i) => `WORD_${idx}_${i + 1}`);
  const groups = Array.from({ length: 4 }, (_, groupIndex) => {
    const start = groupIndex * 4;
    return {
      groupIndex,
      label: `Category ${groupIndex + 1} Board ${idx}`,
      words: words.slice(start, start + 4),
      hiddenColor: colors[groupIndex]
    };
  });

  return {
    title: `Seed Board ${idx}`,
    sourceWords: words,
    difficulty: difficulties[idx % difficulties.length],
    status: 'approved',
    authorName: 'Seed Author',
    notes: 'Development seed board',
    groups
  };
}

async function main() {
  const existing = await prisma.speedBoard.count();
  if (existing >= 12) {
    console.log('Seed boards already present.');
    return;
  }

  for (let i = 1; i <= 12; i += 1) {
    const board = boardTemplate(i);
    await prisma.speedBoard.create({
      data: {
        title: board.title,
        sourceWords: board.sourceWords,
        difficulty: board.difficulty,
        status: board.status,
        authorName: board.authorName,
        notes: board.notes,
        groups: {
          create: board.groups
        }
      }
    });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const approvedBoards = await prisma.speedBoard.findMany({
    where: { status: { in: ['approved', 'scheduled', 'published'] } },
    take: 4,
    orderBy: { createdAt: 'asc' }
  });

  if (approvedBoards.length === 4) {
    const dailySet = await prisma.dailySet.upsert({
      where: { playDate: today },
      update: {},
      create: { playDate: today }
    });

    await prisma.dailySetBoard.deleteMany({ where: { dailySetId: dailySet.id } });

    for (let roundIndex = 0; roundIndex < 4; roundIndex += 1) {
      await prisma.dailySetBoard.create({
        data: {
          dailySetId: dailySet.id,
          boardId: approvedBoards[roundIndex].id,
          roundIndex
        }
      });
    }
  }

  console.log('Seed complete.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
