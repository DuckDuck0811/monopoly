require('dotenv').config();

const assert = require('node:assert/strict');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const spaces = [
  { name: 'Xuất phát', kind: 'start' },
  { name: 'Cần Thơ', shortName: 'Cần Thơ', subtitle: 'Chợ nổi', kind: 'city', region: 'Miền Nam', price: 1600000 },
  { name: 'Phú Quốc', shortName: 'Phú Quốc', subtitle: 'Đảo ngọc', kind: 'city', region: 'Miền Nam', price: 2800000, owner: 'Minh Anh' },
  { name: 'Cơ hội', kind: 'chance' },
  { name: 'Vũng Tàu', shortName: 'Vũng Tàu', subtitle: 'Biển gần Sài Gòn', kind: 'city', region: 'Miền Nam', price: 1800000 },
  { name: 'Ga Sài Gòn', kind: 'transport' },
  { name: 'TP. Hồ Chí Minh', shortName: 'TP. HCM', subtitle: 'Sài Gòn sôi động', kind: 'city', region: 'Miền Nam', price: 3200000, owner: 'Hoàng Nam' },
  { name: 'Thuế du lịch', kind: 'fee' },
  { name: 'Tây Ninh', shortName: 'Tây Ninh', subtitle: 'Núi Bà Đen', kind: 'city', region: 'Miền Nam', price: 1400000, owner: 'Quốc Bảo' },
  { name: 'Bến Tre', shortName: 'Bến Tre', subtitle: 'Xứ dừa', kind: 'city', region: 'Miền Nam', price: 1200000 },
  { name: 'Trạm dừng', kind: 'corner' },
  { name: 'Cà Mau', shortName: 'Cà Mau', subtitle: 'Mũi Cà Mau', kind: 'city', region: 'Miền Nam', price: 1400000 },
  { name: 'Bất ngờ', kind: 'event' },
  { name: 'Đà Lạt', shortName: 'Đà Lạt', subtitle: 'Hoa · Mát mẻ', kind: 'city', region: 'Miền Trung', price: 2400000, owner: 'Minh Anh' },
  { name: 'Nha Trang', shortName: 'Nha Trang', subtitle: 'Biển · Tháp Bà', kind: 'city', region: 'Miền Trung', price: 2400000, owner: 'Hoàng Nam' },
  { name: 'Sân bay', kind: 'transport' },
  { name: 'Quy Nhơn', shortName: 'Quy Nhơn', subtitle: 'Biển xanh', kind: 'city', region: 'Miền Trung', price: 1800000 },
  { name: 'Thử thách', kind: 'challenge' },
  { name: 'Hội An', shortName: 'Hội An', subtitle: 'Phố cổ đèn lồng', kind: 'city', region: 'Miền Trung', price: 2200000, owner: 'Quốc Bảo' },
  { name: 'Đà Nẵng', shortName: 'Đà Nẵng', subtitle: 'Cầu Rồng', kind: 'city', region: 'Miền Trung', price: 2000000, owner: 'Minh Anh' },
  { name: 'Lễ hội', kind: 'festival' },
  {
    name: 'Huế',
    shortName: 'Huế',
    subtitle: 'Cố đô',
    kind: 'city',
    region: 'Miền Trung',
    price: 1800000,
    description: 'Đại Nội trầm mặc bên dòng Hương, lưu giữ kiến trúc cung đình và nét duyên của vùng đất cố đô.',
    landmark: 'Đại Nội',
    specialty: 'Bún bò Huế',
    effect: 'Thu thêm phí khi có lễ hội.',
    rentLevels: [270000, 540000, 810000, 1080000],
  },
  { name: 'Cơ hội', kind: 'chance' },
  { name: 'Quảng Bình', shortName: 'Quảng Bình', subtitle: 'Hang Sơn Đoòng', kind: 'city', region: 'Miền Trung', price: 1600000 },
  { name: 'Ninh Bình', shortName: 'Ninh Bình', subtitle: 'Tràng An', kind: 'city', region: 'Miền Bắc', price: 2000000, owner: 'Hoàng Nam' },
  { name: 'Ga Hà Nội', kind: 'transport' },
  { name: 'Hà Nội', shortName: 'Hà Nội', subtitle: 'Phở · Ngàn năm', kind: 'city', region: 'Miền Bắc', price: 3200000, owner: 'Thùy Linh' },
  { name: 'Bất ngờ', kind: 'event' },
  { name: 'Hải Phòng', shortName: 'Hải Phòng', subtitle: 'Cảng biển', kind: 'city', region: 'Miền Bắc', price: 2200000 },
  { name: 'Hạ Long', shortName: 'Hạ Long', subtitle: 'Vịnh di sản', kind: 'city', region: 'Miền Bắc', price: 2800000, owner: 'Thùy Linh' },
  { name: 'Vi vu Việt Nam', kind: 'corner' },
  { name: 'Sa Pa', shortName: 'Sa Pa', subtitle: 'Ruộng bậc thang', kind: 'city', region: 'Miền Bắc', price: 2400000, owner: 'Thùy Linh' },
  { name: 'Cơ hội', kind: 'chance' },
  { name: 'Hà Giang', shortName: 'Hà Giang', subtitle: 'Cao nguyên đá', kind: 'city', region: 'Miền Bắc', price: 2000000 },
  { name: 'Thu phí', kind: 'fee' },
  { name: 'Bến xe', kind: 'transport' },
  { name: 'Cao Bằng', shortName: 'Cao Bằng', subtitle: 'Thác Bản Giốc', kind: 'city', region: 'Miền Bắc', price: 1600000, owner: 'Thùy Linh' },
  { name: 'Thử thách', kind: 'challenge' },
  { name: 'Mộc Châu', shortName: 'Mộc Châu', subtitle: 'Đồi chè · Hoa', kind: 'city', region: 'Miền Bắc', price: 1800000 },
  { name: 'Bất ngờ', kind: 'event' },
];

const positions = [
  ...Array.from({ length: 11 }, (_, index) => ({ row: 11, column: 11 - index })),
  ...Array.from({ length: 10 }, (_, index) => ({ row: 10 - index, column: 1 })),
  ...Array.from({ length: 10 }, (_, index) => ({ row: 1, column: index + 2 })),
  ...Array.from({ length: 9 }, (_, index) => ({ row: index + 2, column: 11 })),
];

assert.equal(spaces.length, 40, 'The board must have 40 spaces.');
assert.equal(positions.length, spaces.length, 'Every space needs a board position.');
assert.equal(
  new Set(positions.map(({ row, column }) => `${row}:${column}`)).size,
  positions.length,
  'Board positions must be unique.',
);

async function main() {
  for (const [index, space] of spaces.entries()) {
    const tile = { id: index, ...space, ...positions[index] };
    await prisma.boardTile.upsert({
      where: { id: tile.id },
      create: tile,
      update: tile,
    });
  }

  console.log(`Seeded ${spaces.length} board tiles.`);
}

main()
  .catch((error) => {
    console.error('Failed to seed board tiles:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
