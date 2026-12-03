require('dotenv').config();

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const boardTiles = [
  { id: 0, name: 'Xuất phát', kind: 'start', row: 6, column: 6 },
  { id: 1, name: 'Hà Nội', kind: 'city', row: 6, column: 5 },
  { id: 2, name: 'Cơ hội', kind: 'chance', row: 6, column: 4 },
  { id: 3, name: 'Hải Phòng', kind: 'city', row: 6, column: 3 },
  { id: 4, name: 'Huế', kind: 'city', row: 6, column: 2 },
  { id: 5, name: 'Nhà tù', kind: 'corner', row: 6, column: 1 },
  { id: 6, name: 'Đà Nẵng', kind: 'city', row: 5, column: 1 },
  { id: 7, name: 'Hội An', kind: 'city', row: 4, column: 1 },
  { id: 8, name: 'Sự kiện', kind: 'event', row: 3, column: 1 },
  { id: 9, name: 'Nha Trang', kind: 'city', row: 2, column: 1 },
  { id: 10, name: 'Bãi đỗ xe', kind: 'corner', row: 1, column: 1 },
  { id: 11, name: 'Đà Lạt', kind: 'city', row: 1, column: 2 },
  { id: 12, name: 'TP. Hồ Chí Minh', kind: 'city', row: 1, column: 3 },
  { id: 13, name: 'Cơ hội', kind: 'chance', row: 1, column: 4 },
  { id: 14, name: 'Cần Thơ', kind: 'city', row: 1, column: 5 },
  { id: 15, name: 'Vào tù', kind: 'corner', row: 1, column: 6 },
  { id: 16, name: 'Phú Quốc', kind: 'city', row: 2, column: 6 },
  { id: 17, name: 'Thuế', kind: 'tax', row: 3, column: 6 },
  { id: 18, name: 'Ga tàu', kind: 'station', row: 4, column: 6 },
  { id: 19, name: 'Vịnh Hạ Long', kind: 'city', row: 5, column: 6 },
];

async function main() {
  for (const tile of boardTiles) {
    await prisma.boardTile.upsert({
      where: { id: tile.id },
      create: tile,
      update: tile,
    });
  }

  console.log(`Seeded ${boardTiles.length} board tiles.`);
}

main()
  .catch((error) => {
    console.error('Failed to seed board tiles:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
