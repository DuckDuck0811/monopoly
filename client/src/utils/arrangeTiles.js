import { CITY_DETAILS } from '../data/cities'

const BOARD_SLOTS = [
  // Top-left corner -> Top edge going right (North)
  { name: 'Xuất phát', row: 1, column: 1 },
  { name: 'Hà Nội', row: 1, column: 2 },
  { name: 'Hải Phòng', row: 1, column: 3 },
  { kind: 'chance', row: 1, column: 4 },
  { name: 'Hạ Long', row: 1, column: 5 },
  { name: 'Sa Pa', row: 1, column: 6 },
  { name: 'Ninh Bình', row: 1, column: 7 },
  { name: 'Hà Giang', row: 1, column: 8 },
  { name: 'Cao Bằng', row: 1, column: 9 },
  { name: 'Mộc Châu', row: 1, column: 10 },

  // Top-right corner -> Right edge going down (Central)
  { name: 'Trạm dừng', displayName: 'Dừng chân', fullName: 'Trạm dừng chân', row: 1, column: 11 },
  { name: 'Quảng Bình', row: 2, column: 11 },
  { name: 'Huế', row: 3, column: 11 },
  { kind: 'event', row: 4, column: 11 },
  { name: 'Đà Nẵng', row: 5, column: 11 },
  { name: 'Hội An', row: 6, column: 11 },
  { name: 'Sân bay', row: 7, column: 11 },
  { name: 'Quy Nhơn', row: 8, column: 11 },
  { name: 'Nha Trang', row: 9, column: 11 },
  { name: 'Đà Lạt', row: 10, column: 11 },

  // Bottom-right corner -> Bottom edge going left (South)
  { name: 'Lễ hội', row: 11, column: 11 },
  { name: 'TP. Hồ Chí Minh', row: 11, column: 10 },
  { name: 'Cần Thơ', row: 11, column: 9 },
  { kind: 'chance', row: 11, column: 8 },
  { name: 'Phú Quốc', row: 11, column: 7 },
  { name: 'Cà Mau', row: 11, column: 6 },
  { name: 'Thu phí', row: 11, column: 5 },
  { name: 'Bến Tre', row: 11, column: 4 },
  { name: 'Tây Ninh', row: 11, column: 3 },
  { name: 'Vũng Tàu', row: 11, column: 2 },

  // Bottom-left corner -> Left edge going up (Specials & Transport)
  { name: 'Vi vu Việt Nam', displayName: 'Đặc biệt', fullName: 'Di chuyển đặc biệt', row: 11, column: 1 },
  { name: 'Ga Hà Nội', displayName: 'Ga', fullName: 'Ga Hà Nội', row: 10, column: 1 },
  { kind: 'chance', row: 9, column: 1 },
  { kind: 'event', row: 8, column: 1 },
  { kind: 'challenge', row: 7, column: 1 },
  { name: 'Bến xe', row: 6, column: 1 },
  { name: 'Thuế du lịch', displayName: 'Thu phí', fullName: 'Thuế du lịch', row: 5, column: 1 },
  { kind: 'challenge', row: 4, column: 1 },
  { name: 'Ga Sài Gòn', displayName: 'Ga', fullName: 'Ga Sài Gòn', row: 3, column: 1 },
  { kind: 'event', row: 2, column: 1 },
]

export function arrangeBoardTiles(rawTiles) {
  if (!Array.isArray(rawTiles) || rawTiles.length === 0) return []

  const remaining = [...rawTiles]
  const arranged = []

  for (const slot of BOARD_SLOTS) {
    let idx = -1
    if (slot.name) {
      idx = remaining.findIndex((t) => t.name === slot.name)
    }
    if (idx === -1 && slot.kind) {
      idx = remaining.findIndex((t) => t.kind === slot.kind)
    }
    if (idx === -1 && remaining.length > 0) {
      idx = 0
    }

    if (idx !== -1) {
      const [tile] = remaining.splice(idx, 1)
      const cityExtra = CITY_DETAILS[tile.name] || {}
      arranged.push({
        ...tile,
        ...cityExtra,
        fullName: slot.fullName || tile.name,
        name: slot.displayName || tile.name,
        shortName: slot.displayName || tile.shortName || tile.name,
        row: slot.row,
        column: slot.column,
      })
    }
  }

  return arranged
}
