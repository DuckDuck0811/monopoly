import { CITY_DETAILS } from '../data/cities'

// 13 columns x 9 rows = 40 perimeter tiles (clockwise from top-left)
const BOARD_SLOTS = [
  // Top-left corner -> Top edge going right (col 1..13, row 1) - North
  { name: 'Xuất phát', row: 1, column: 1 },
  { name: 'Hà Nội', row: 1, column: 2 },
  { name: 'Hải Phòng', row: 1, column: 3 },
  { kind: 'chance', row: 1, column: 4 },
  { name: 'Hạ Long', row: 1, column: 5 },
  { name: 'Sa Pa', row: 1, column: 6 },
  { kind: 'event', row: 1, column: 7 },
  { name: 'Ninh Bình', row: 1, column: 8 },
  { name: 'Hà Giang', row: 1, column: 9 },
  { kind: 'challenge', row: 1, column: 10 },
  { name: 'Cao Bằng', row: 1, column: 11 },
  { name: 'Mộc Châu', row: 1, column: 12 },

  // Top-right corner -> Right edge going down (col 13, row 1..9) - Central
  { name: 'Trạm dừng', row: 1, column: 13 },
  { name: 'Quảng Bình', row: 2, column: 13 },
  { name: 'Huế', row: 3, column: 13 },
  { name: 'Đà Nẵng', row: 4, column: 13 },
  { name: 'Hội An', row: 5, column: 13 },
  { name: 'Quy Nhơn', row: 6, column: 13 },
  { name: 'Nha Trang', row: 7, column: 13 },
  { name: 'Đà Lạt', row: 8, column: 13 },

  // Bottom-right corner -> Bottom edge going left (col 13..1, row 9) - South
  { name: 'Lễ hội', row: 9, column: 13 },
  { name: 'TP. Hồ Chí Minh', row: 9, column: 12 },
  { name: 'Cần Thơ', row: 9, column: 11 },
  { kind: 'chance', row: 9, column: 10 },
  { name: 'Phú Quốc', row: 9, column: 9 },
  { name: 'Cà Mau', row: 9, column: 8 },
  { name: 'Thu phí', row: 9, column: 7 },
  { name: 'Bến Tre', row: 9, column: 6 },
  { name: 'Tây Ninh', row: 9, column: 5 },
  { kind: 'event', row: 9, column: 4 },
  { name: 'Vũng Tàu', row: 9, column: 3 },
  { name: 'Sân bay', row: 9, column: 2 },

  // Bottom-left corner -> Left edge going up (col 1, row 9..1) - Specials & Transport
  { name: 'Vi vu Việt Nam', row: 9, column: 1 },
  { name: 'Ga Hà Nội', row: 8, column: 1 },
  { kind: 'chance', row: 7, column: 1 },
  { name: 'Bến xe', row: 6, column: 1 },
  { name: 'Thuế du lịch', row: 5, column: 1 },
  { kind: 'challenge', row: 4, column: 1 },
  { name: 'Ga Sài Gòn', row: 3, column: 1 },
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
        shortName: slot.displayName || tile.name,
        row: slot.row,
        column: slot.column,
      })
    }
  }

  return arranged
}
