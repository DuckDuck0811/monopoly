<script setup>
import { computed, onMounted, ref } from 'vue'
import GameBoard from './components/GameBoard.vue'
import TileDetails from './components/TileDetails.vue'
import { TOKENS } from './data/tokens'
import { arrangeBoardTiles } from './utils/arrangeTiles'

const tiles = ref([])
const loading = ref(true)
const error = ref('')
const selectedTileId = ref(null)
const failedChipTokens = ref({})

const players = ref([
  { name: 'Minh Anh', initials: 'MA', tokenId: TOKENS[0].id, imageSrc: TOKENS[0].imageSrc, tokenAlt: TOKENS[0].alt, hex: TOKENS[0].hex, symbol: TOKENS[0].symbol, cash: 12800000, places: 3, position: 0, isBot: false },
  { name: 'Hoàng Nam', initials: 'HN', tokenId: TOKENS[1].id, imageSrc: TOKENS[1].imageSrc, tokenAlt: TOKENS[1].alt, hex: TOKENS[1].hex, symbol: TOKENS[1].symbol, cash: 10200000, places: 2, position: 0, isBot: true },
  { name: 'Quốc Bảo', initials: 'QB', tokenId: TOKENS[2].id, imageSrc: TOKENS[2].imageSrc, tokenAlt: TOKENS[2].alt, hex: TOKENS[2].hex, symbol: TOKENS[2].symbol, cash: 8600000, places: 2, position: 0, isBot: true },
  { name: 'Thùy Linh', initials: 'TL', tokenId: TOKENS[3].id, imageSrc: TOKENS[3].imageSrc, tokenAlt: TOKENS[3].alt, hex: TOKENS[3].hex, symbol: TOKENS[3].symbol, cash: 14600000, places: 4, position: 0, isBot: true },
])

const currentPlayerIndex = ref(0)
const dice = ref([null, null])
const hasRolled = ref(false)
const logs = ref(['Minh Anh bắt đầu tại Xuất phát.'])

const currentPlayer = computed(() => players.value[currentPlayerIndex.value])
const selectedTile = computed(() => tiles.value.find((t) => t.id === selectedTileId.value) ?? null)

async function loadBoard() {
  loading.value = true
  error.value = ''
  try {
    const response = await fetch('/api/board/tiles')
    if (!response.ok) throw new Error('Không thể tải dữ liệu bàn cờ.')
    const data = await response.json()
    tiles.value = arrangeBoardTiles(data)
    selectedTileId.value = tiles.value.find((t) => t.name === 'Huế')?.id ?? tiles.value[0]?.id ?? null
  } catch (cause) {
    error.value = cause.message || 'Không kết nối được máy chủ. Hãy kiểm tra backend và cơ sở dữ liệu.'
  } finally {
    loading.value = false
  }
}

function rollDice() {
  const d1 = Math.floor(Math.random() * 6) + 1
  const d2 = Math.floor(Math.random() * 6) + 1
  dice.value = [d1, d2]
  hasRolled.value = true
  logs.value.unshift(`${currentPlayer.value.name} tung được ${d1} + ${d2} = ${d1 + d2}.`)
}

const isMoving = ref(false)

async function movePlayer() {
  if (!hasRolled.value || tiles.value.length === 0 || isMoving.value) return
  isMoving.value = true
  const steps = dice.value[0] + dice.value[1]
  const player = players.value[currentPlayerIndex.value]
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  if (reduceMotion) {
    player.position = (player.position + steps) % tiles.value.length
  } else {
    for (let i = 0; i < steps; i += 1) {
      player.position = (player.position + 1) % tiles.value.length
      await new Promise((resolve) => setTimeout(resolve, 200))
    }
  }

  const landed = tiles.value[player.position]
  if (landed) {
    selectedTileId.value = landed.id
    logs.value.unshift(`${player.name} di chuyển đến ${landed.fullName || landed.name}.`)
  }
  hasRolled.value = false
  dice.value = [null, null]
  isMoving.value = false
  currentPlayerIndex.value = (currentPlayerIndex.value + 1) % players.value.length
}

function buySelectedTile() {
  const tile = selectedTile.value
  if (!tile || !tile.price || tile.owner) return
  const player = currentPlayer.value
  if (player.cash < tile.price) {
    logs.value.unshift(`${player.name} không đủ tiền mua ${tile.name}.`)
    return
  }
  player.cash -= tile.price
  player.places += 1
  tile.owner = player.name
  logs.value.unshift(`${player.name} đã mua ${tile.name} với giá ${formatMoney(tile.price)}.`)
}

function formatMoney(value) {
  return `${new Intl.NumberFormat('vi-VN').format(value)} ₫`
}

onMounted(loadBoard)
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">🇻🇳</span>
        <span class="brand-name">Bàn cờ <strong>Việt Nam</strong></span>
      </div>
      <div class="header-meta">
        <span>Lượt chơi <strong>01 / 30</strong></span>
      </div>
    </header>

    <main class="app-main">
      <section class="board-column">
        <div class="players-bar" aria-label="Danh sách người chơi">
          <div
            v-for="(p, idx) in players"
            :key="p.name"
            class="player-chip"
            :class="{ 'is-active': idx === currentPlayerIndex }"
          >
            <img
              v-if="p.imageSrc && !failedChipTokens[p.name]"
              :src="p.imageSrc"
              :alt="p.tokenAlt || p.name"
              class="chip-token-img"
              @error="failedChipTokens[p.name] = true"
            />
            <span v-else class="chip-token" :style="{ background: p.hex }">{{ p.symbol }}</span>
            <div class="chip-info">
              <div class="chip-name-row">
                <strong>{{ p.name }}</strong>
                <span v-if="p.isBot" class="bot-tag">Bot</span>
                <span v-if="idx === currentPlayerIndex" class="turn-tag">Lượt</span>
              </div>
              <div class="chip-stats">
                <span class="chip-cash">{{ formatMoney(p.cash) }}</span>
                <span>{{ p.places }} TP</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="loading" class="state-box">Đang tải bàn cờ...</div>
        <div v-else-if="error" class="state-box state-box--error">
          <p>{{ error }}</p>
          <button type="button" @click="loadBoard">Thử lại</button>
        </div>
        <GameBoard
          v-else
          :tiles="tiles"
          :selected-tile-id="selectedTileId"
          :players="players"
          :dice="dice"
          :has-rolled="hasRolled"
          :current-player-name="currentPlayer.name"
          @select-tile="selectedTileId = $event"
          @roll-dice="rollDice"
          @move-player="movePlayer"
        />
      </section>

      <aside class="right-column">
        <section class="panel-card">
          <h3>Nhật ký</h3>
          <ul class="log-list">
            <li v-for="(entry, i) in logs.slice(0, 5)" :key="i">{{ entry }}</li>
          </ul>
        </section>

        <TileDetails
          :tile="selectedTile"
          @buy="buySelectedTile"
          @auction="logs.unshift(`Mở đấu giá cho ${selectedTile?.name || 'ô hiện tại'}.`)"
        />
      </aside>
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  background: #f7f5ed;
  color: #35473c;
}

.app-header {
  flex: 0 0 54px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: #fffdf8;
  border-bottom: 1px solid #e4e6db;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-mark {
  font-size: 1.35rem;
}

.brand-name {
  font-size: 1.15rem;
  font-weight: 800;
  color: #274c3d;
}

.brand-name strong {
  color: #c95442;
}

.header-meta {
  font-size: 0.85rem;
  color: #5b6d60;
}

.app-main {
  flex: 1 1 0;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 310px;
  gap: 14px;
  padding: 10px 18px 12px;
}

.board-column {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  gap: 8px;
}

.players-bar {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.player-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 12px;
  border: 1px solid #e2e4d5;
  background: #fffdf8;
}

.player-chip.is-active {
  border-color: #c95442;
  background: #fff6f2;
  box-shadow: 0 3px 10px rgb(201 84 66 / 12%);
}

.chip-token-img {
  width: 40px;
  height: 40px;
  object-fit: contain;
  flex-shrink: 0;
  filter: drop-shadow(0 2px 3px rgb(0 0 0 / 25%));
}

.chip-token {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  color: #fff;
  font-size: 0.85rem;
  flex-shrink: 0;
}

.chip-info {
  min-width: 0;
  flex: 1;
}

.chip-name-row {
  display: flex;
  align-items: center;
  gap: 5px;
}

.chip-name-row strong {
  font-size: 0.8rem;
  color: #213529;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bot-tag {
  padding: 1px 5px;
  border-radius: 4px;
  background: #e5e7eb;
  color: #374151;
  font-size: 0.65rem;
  font-weight: 700;
}

.turn-tag {
  padding: 1px 5px;
  border-radius: 4px;
  background: #c95442;
  color: #fff;
  font-size: 0.65rem;
  font-weight: 700;
}

.chip-stats {
  display: flex;
  justify-content: space-between;
  font-size: 0.72rem;
  color: #5b6d60;
  margin-top: 2px;
}

.chip-cash {
  font-weight: 700;
  color: #34745d;
}

.right-column {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  overflow-y: auto;
}

.panel-card {
  padding: 10px 12px;
  border: 1px solid #e2e4d5;
  border-radius: 14px;
  background: #fffefa;
}

.panel-card h3 {
  margin: 0 0 6px;
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #6b7b6e;
}

.log-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.78rem;
  color: #4a5c4e;
}

.log-list li {
  padding-left: 8px;
  border-left: 2px solid #d5dfd0;
}

.state-box {
  flex: 1;
  display: grid;
  place-content: center;
  gap: 10px;
  border-radius: 16px;
  background: #fffefa;
  border: 1px solid #e2e4d5;
}

@media (min-width: 900px) {
  .app-shell {
    height: 100dvh;
    overflow: hidden;
  }
}

@media (max-width: 899px) {
  .app-main {
    grid-template-columns: 1fr;
  }

  .players-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
