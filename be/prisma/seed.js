require('dotenv').config();

const assert = require('node:assert/strict');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const tiles = [
  { name: 'Xuất phát', kind: 'start' },
  { name: 'Cần Thơ', subtitle: 'Chợ nổi Cái Răng', kind: 'city', region: 'Miền Nam', price: 1600000 },
  { name: 'Phú Quốc', subtitle: 'Đảo ngọc', kind: 'city', region: 'Miền Nam', price: 2800000 },
  { name: 'Cơ hội', kind: 'chance' },
  { name: 'Vũng Tàu', subtitle: 'Biển gần Sài Gòn', kind: 'city', region: 'Miền Nam', price: 1800000 },
  { name: 'Ga Sài Gòn', kind: 'transport' },
  { name: 'TP. Hồ Chí Minh', shortName: 'TP. HCM', subtitle: 'Sài Gòn sôi động', kind: 'city', region: 'Miền Nam', price: 3200000 },
  { name: 'Thuế du lịch', kind: 'fee' },
  { name: 'Tây Ninh', subtitle: 'Núi Bà Đen', kind: 'city', region: 'Miền Nam', price: 1400000 },
  { name: 'Bến Tre', subtitle: 'Xứ dừa', kind: 'city', region: 'Miền Nam', price: 1200000 },
  { name: 'Trạm dừng', kind: 'corner' },
  { name: 'Cà Mau', subtitle: 'Mũi Cà Mau', kind: 'city', region: 'Miền Nam', price: 1400000 },
  { name: 'Bất ngờ', kind: 'event' },
  { name: 'Đà Lạt', subtitle: 'Thành phố ngàn hoa', kind: 'city', region: 'Miền Trung', price: 2400000 },
  { name: 'Nha Trang', subtitle: 'Biển và Tháp Bà', kind: 'city', region: 'Miền Trung', price: 2400000 },
  { name: 'Sân bay', kind: 'transport' },
  { name: 'Quy Nhơn', subtitle: 'Biển xanh', kind: 'city', region: 'Miền Trung', price: 1800000 },
  { name: 'Thử thách', kind: 'challenge' },
  { name: 'Hội An', subtitle: 'Phố cổ đèn lồng', kind: 'city', region: 'Miền Trung', price: 2200000 },
  { name: 'Đà Nẵng', subtitle: 'Cầu Rồng', kind: 'city', region: 'Miền Trung', price: 2000000 },
  { name: 'Lễ hội', kind: 'festival' },
  { name: 'Huế', subtitle: 'Cố đô', kind: 'city', region: 'Miền Trung', price: 1800000 },
  { name: 'Cơ hội', kind: 'chance' },
  { name: 'Quảng Bình', subtitle: 'Hang Sơn Đoòng', kind: 'city', region: 'Miền Trung', price: 1600000 },
  { name: 'Ninh Bình', subtitle: 'Tràng An', kind: 'city', region: 'Miền Bắc', price: 2000000 },
  { name: 'Ga Hà Nội', kind: 'transport' },
  { name: 'Hà Nội', subtitle: 'Phố cổ ngàn năm', kind: 'city', region: 'Miền Bắc', price: 3200000 },
  { name: 'Bất ngờ', kind: 'event' },
  { name: 'Hải Phòng', subtitle: 'Thành phố cảng', kind: 'city', region: 'Miền Bắc', price: 2200000 },
  { name: 'Hạ Long', subtitle: 'Vịnh di sản', kind: 'city', region: 'Miền Bắc', price: 2800000 },
  { name: 'Vi vu Việt Nam', kind: 'corner' },
  { name: 'Sa Pa', subtitle: 'Ruộng bậc thang', kind: 'city', region: 'Miền Bắc', price: 2400000 },
  { name: 'Cơ hội', kind: 'chance' },
  { name: 'Hà Giang', subtitle: 'Cao nguyên đá', kind: 'city', region: 'Miền Bắc', price: 2000000 },
  { name: 'Thu phí', kind: 'fee' },
  { name: 'Bến xe', kind: 'transport' },
  { name: 'Cao Bằng', subtitle: 'Thác Bản Giốc', kind: 'city', region: 'Miền Bắc', price: 1600000 },
  { name: 'Thử thách', kind: 'challenge' },
  { name: 'Mộc Châu', subtitle: 'Đồi chè và hoa', kind: 'city', region: 'Miền Bắc', price: 1800000 },
  { name: 'Bất ngờ', kind: 'event' },
];

const positions = [
  ...Array.from({ length: 11 }, (_, i) => ({ row: 11, column: 11 - i })),
  ...Array.from({ length: 10 }, (_, i) => ({ row: 10 - i, column: 1 })),
  ...Array.from({ length: 10 }, (_, i) => ({ row: 1, column: i + 2 })),
  ...Array.from({ length: 9 }, (_, i) => ({ row: i + 2, column: 11 })),
];

assert.equal(tiles.length, 40, 'Bàn cờ cần có đúng 40 ô.');
assert.equal(tiles.filter(({ kind }) => kind === 'city').length, 22, 'Bàn cờ cần có đúng 22 thành phố.');
assert.equal(positions.length, tiles.length, 'Mỗi ô cần có một vị trí.');

async function main() {
  for (const [id, tile] of tiles.entries()) {
    const data = {
      shortName: null,
      subtitle: null,
      region: null,
      price: null,
      owner: null,
      description: null,
      landmark: null,
      specialty: null,
      effect: null,
      rentLevels: null,
      ...tile,
      ...positions[id],
    };
    await prisma.boardTile.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  }
  console.log('Đã nạp 40 ô bàn cờ, gồm 22 thành phố.');
}

main()
  .catch((error) => {
    console.error('Không thể nạp dữ liệu bàn cờ:', error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
