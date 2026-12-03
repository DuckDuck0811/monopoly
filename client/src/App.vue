<script setup>
import { computed, onMounted, ref } from 'vue'
import GameBoard from './components/GameBoard.vue'
import TileDetails from './components/TileDetails.vue'

const tabs = [
  { id: 'board', label: 'Bàn cờ' },
  { id: 'players', label: 'Người chơi' },
  { id: 'actions', label: 'Hành động' },
]

const players = [
  { name: 'Minh Anh', initials: 'MA', color: 'coral', cash: 6400000, places: 3 },
  { name: 'Hoàng Nam', initials: 'HN', color: 'blue', cash: 5200000, places: 2 },
  { name: 'Quốc Bảo', initials: 'QB', color: 'gold', cash: 7100000, places: 2 },
  { name: 'Thùy Linh', initials: 'TL', color: 'violet', cash: 4800000, places: 4 },
]

const tiles = ref([])
const loading = ref(true)
const errorMessage = ref('')
const selectedTileId = ref(null)
const activeTab = ref('board')
const utilityPanel = ref('')
const notice = ref('')

const selectedTile = computed(
  () => tiles.value.find((tile) => tile.id === selectedTileId.value) ?? null,
)

async function loadBoard() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch('/api/board/tiles')

    if (!response.ok) {
      throw new Error(`Board request failed with status ${response.status}`)
    }

    tiles.value = await response.json()
    selectedTileId.value =
      tiles.value.find((tile) => tile.name === 'Huế')?.id ?? tiles.value[0]?.id ?? null
  } catch (error) {
    console.error('Failed to load board tiles:', error)
    errorMessage.value = 'Không tải được bàn cờ. Kiểm tra backend và PostgreSQL rồi thử lại.'
  } finally {
    loading.value = false
  }
}

function showUtilityPanel(panel) {
  utilityPanel.value = utilityPanel.value === panel ? '' : panel
}

function startGame() {
  notice.value = 'Phần luật chơi và tung xúc xắc sẽ được bổ sung tiếp theo.'
}

function formatMoney(value) {
  return new Intl.NumberFormat('vi-VN').format(value)
}

onMounted(loadBoard)
</script>

<template>
  <div class="game-app">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M7 21V4.5a1.5 1.5 0 0 1 1.5-1.5H20l-3.5 4L20 11H8.5A1.5 1.5 0 0 0 7 12.5" />
          </svg>
        </span>
        <span class="brand-name">Bàn cờ <strong>Việt Nam</strong></span>
      </div>

      <div class="topbar-right">
        <div class="round-counter">
          <span>Lượt chơi</span>
          <strong>01 <i>/ 30</i></strong>
        </div>
        <button
          class="icon-button"
          type="button"
          :aria-expanded="utilityPanel === 'settings'"
          aria-label="Cài đặt"
          @click="showUtilityPanel('settings')"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
            <path d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 0 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 0 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 0 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 0 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 0 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 0 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" />
          </svg>
        </button>
        <button
          class="icon-button"
          type="button"
          :aria-expanded="utilityPanel === 'chat'"
          aria-label="Mở trò chuyện"
          @click="showUtilityPanel('chat')"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-3 2v-5.2A7.5 7.5 0 1 1 20 11.5Z" />
            <path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" />
          </svg>
        </button>
      </div>

      <div v-if="utilityPanel" class="utility-popover" role="status">
        <strong>{{ utilityPanel === 'settings' ? 'Cài đặt phòng' : 'Trò chuyện' }}</strong>
        <p>
          {{
            utilityPanel === 'settings'
              ? 'Thiết lập phòng sẽ có khi phần tạo trận được hoàn thiện.'
              : 'Trò chuyện nhiều người sẽ được nối sau khi có phòng chơi.'
          }}
        </p>
        <button type="button" @click="utilityPanel = ''">Đóng</button>
      </div>
    </header>

    <nav class="game-tabs" role="tablist" aria-label="Khu vực trò chơi">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab.id"
        :class="{ 'is-active': activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </nav>

    <main class="page-content">
      <div class="page-title">
        <span class="title-dot" aria-hidden="true"></span>
        <h1>Hành trình khám phá Việt Nam</h1>
      </div>

      <div v-if="activeTab === 'board'">
        <div v-if="loading" class="page-state" role="status">Đang tải bàn cờ...</div>
        <div v-else-if="errorMessage" class="page-state page-state--error" role="alert">
          <p>{{ errorMessage }}</p>
          <button type="button" @click="loadBoard">Thử tải lại</button>
        </div>
        <div v-else class="game-layout">
          <GameBoard
            :tiles="tiles"
            :selected-tile-id="selectedTileId"
            @select-tile="selectedTileId = $event"
            @start-game="startGame"
          />
          <TileDetails :tile="selectedTile" />
        </div>
        <p v-if="notice" class="prototype-notice" role="status">{{ notice }}</p>
      </div>

      <section v-else-if="activeTab === 'players'" class="players-view" aria-label="Người chơi">
        <article
          v-for="player in players"
          :key="player.name"
          class="player-card"
          :class="`player-card--${player.color}`"
        >
          <div class="player-card-heading">
            <span class="player-avatar" :class="`avatar--${player.color}`">{{ player.initials }}</span>
            <div>
              <h2>{{ player.name }}</h2>
              <p>{{ player.name === 'Minh Anh' ? 'Đang tới lượt' : 'Người chơi' }}</p>
            </div>
          </div>
          <dl>
            <div><dt>Tiền mặt</dt><dd>{{ formatMoney(player.cash) }} ₫</dd></div>
            <div><dt>Địa điểm sở hữu</dt><dd>{{ player.places }}</dd></div>
          </dl>
        </article>
      </section>

      <section v-else class="actions-view" aria-label="Hành động">
        <div class="actions-card">
          <span class="action-icon" aria-hidden="true">01</span>
          <div>
            <h2>Hành động trong lượt</h2>
            <p>Tung xúc xắc, di chuyển và xử lý ô đang đứng sẽ được nối với luật game ở bước tiếp theo.</p>
          </div>
        </div>
      </section>
    </main>

    <footer class="game-footer">
      <span>Mỗi điểm đến, một cơ hội. Mỗi hành trình, một câu chuyện.</span>
      <span class="footer-pride">Tự hào khám phá Việt Nam</span>
    </footer>
  </div>
</template>
