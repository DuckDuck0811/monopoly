<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cityByName } from './cities.js'
import GameBoard from './components/GameBoard.vue'
import GameIcon from './components/GameIcon.vue'
import GameModal from './components/GameModal.vue'
import Landscape from './components/Landscape.vue'
import TileDetails from './components/TileDetails.vue'
import LobbyEntry from './components/LobbyEntry.vue'
import LobbyRoom from './components/LobbyRoom.vue'
import { useLobby } from './composables/useLobby.js'
import { arrangeBoardTiles } from './utils/arrangeTiles.js'

const colors = ['#d45d47', '#258c80', '#d69a30', '#7276b0']
const initialPlayers = [
  { name: 'Minh Anh', initials: 'MA', cash: 12800000, pos: 0, token: 'hat', label: 'Bạn', isBot: false, skip: false },
  { name: 'Hoàng Nam', initials: 'HN', cash: 10200000, pos: 14, token: 'bike', label: 'Nhà đầu tư', isBot: true, skip: false },
  { name: 'Thùy Linh', initials: 'TL', cash: 14600000, pos: 26, token: 'boat', label: 'Nhà khám phá', isBot: true, skip: false },
  { name: 'Quốc Bảo', initials: 'QB', cash: 8600000, pos: 8, token: 'lantern', label: 'Lữ khách', isBot: true, skip: false },
]
const playerIndexByName = new Map(initialPlayers.map((player, index) => [player.name, index]))
const iconsByKind = {
  start: 'flag',
  city: 'home',
  chance: 'gift',
  event: 'star',
  tax: 'coin',
  station: 'train',
  rest: 'cup',
  festival: 'lantern',
  challenge: 'cup',
  travel: 'plane',
}
const specialKindsByName = {
  'Thuế du lịch': 'tax',
  'Thu phí': 'tax',
  'Trạm dừng': 'rest',
  'Vi vu Việt Nam': 'travel',
}
const control =
  'min-h-11 rounded-xl transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'

const {
  room,
  players: lobbyPlayers,
  currentUser,
  isHost,
  canStart,
  startDisabledReason,
  createRoom,
  joinRoom,
  addBot,
  removeBot,
  toggleReady,
  startGame: startLobbyGame,
  leaveToEntry,
  backToLobby,
} = useLobby()

const lobbyTokens = ['hat', 'bike', 'boat', 'lantern']
const selectedPlayerIndex = ref(null)
const showBackToLobbyConfirm = ref(false)

function handleCreateRoom(name) {
  createRoom(name)
}

function handleJoinRoom({ code, name, onError }) {
  const res = joinRoom(code, name)
  if (!res.ok && onError) {
    onError(res.error)
  }
}

function handleStartFromLobby() {
  if (!startLobbyGame()) return
  players.value = lobbyPlayers.value.map((lp, index) => ({
    name: lp.name,
    initials: lp.initials,
    cash: 12800000,
    pos: 0,
    token: lobbyTokens[index % lobbyTokens.length],
    label: lp.isHost ? 'Bạn' : lp.type === 'bot' ? 'Bot' : 'Người chơi',
    isBot: lp.type === 'bot',
    skip: false,
  }))
}

const tiles = ref([])
const loading = ref(true)
const errorMessage = ref('')
const players = ref(initialPlayers.map((player) => ({ ...player })))
const owners = ref({})
const buildings = ref({ 13: 1, 26: 2, 6: 1 })
const turn = ref(0)
const round = ref(1)
const dice = ref([3, 5])
const phase = ref('ready')
const selected = ref(null)
const hovered = ref(null)
const card = ref(false)
const flipped = ref(false)
const panel = ref(null)
const sound = ref(true)
const message = ref('')
const auction = ref(false)
const mobileTab = ref('board')
const logs = ref([
  { id: 1, text: 'Chào mừng đến với hành trình Việt Nam!', time: 'Bắt đầu' },
  { id: 2, text: 'Minh Anh mua Đà Nẵng với giá 2.000.000 ₫.', time: '14:30' },
  { id: 3, text: 'Thùy Linh xây thêm công trình tại Hà Nội.', time: '14:31' },
])
const nextLogId = ref(4)
const hoverTimer = ref(null)
const botTimer = ref(null)
const timers = []

const savedMessages = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem('vietnam-board-chat') || 'null')
    if (Array.isArray(saved) && saved.every((item) => typeof item === 'string')) return saved
  } catch {
    // Chat remains available when browser storage is disabled.
  }
  return ['Thùy Linh: Chúc cả nhà một chuyến đi may mắn!']
})()
const messages = ref(savedMessages)

const active = computed(() => players.value[turn.value])
const currentTile = computed(() => tiles.value.find((tile) => tile.id === active.value?.pos) ?? null)
const selectedTile = computed(() => tiles.value.find((tile) => tile.id === selected.value) ?? null)
const hoveredTile = computed(() => tiles.value.find((tile) => tile.id === hovered.value?.id) ?? null)
const isMyTurn = computed(() => turn.value === 0)
const boardTiles = computed(() => {
  const positions = new Map(
    arrangeBoardTiles(tiles.value).map(({ id, row, column }) => [id, { row, column }]),
  )

  return tiles.value.map((tile) => ({ ...tile, ...positions.get(tile.id) }))
})
const canBuy = computed(
  () =>
    phase.value === 'done' &&
    currentTile.value?.kind === 'city' &&
    owners.value[active.value.pos] === undefined,
)

function normalizeTile(tile) {
  let kind = specialKindsByName[tile.name] ?? tile.kind
  if (kind === 'fee') kind = 'tax'
  if (kind === 'transport') kind = 'station'
  if (kind === 'corner' && tile.name !== 'Trạm dừng') kind = 'travel'
  if (tile.name === 'Sân bay') kind = 'station'

  const city = cityByName[tile.shortName] ?? cityByName[tile.name] ?? null
  return {
    ...tile,
    kind,
    city,
    landmark: city?.landmark ?? tile.landmark,
    subtitle: tile.subtitle ?? city?.tagline,
    icon: tile.name === 'Sân bay' ? 'plane' : iconsByKind[kind] ?? 'star',
  }
}

async function loadBoard() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch('/api/board/tiles')
    if (!response.ok) throw new Error(`Board request failed with status ${response.status}`)

    const data = await response.json()
    if (!Array.isArray(data) || data.length !== 40) {
      throw new Error('The board API must return exactly 40 tiles.')
    }

    tiles.value = data.map(normalizeTile)
    owners.value = Object.fromEntries(
      data
        .filter((tile) => tile.owner && playerIndexByName.has(tile.owner))
        .map((tile) => [tile.id, playerIndexByName.get(tile.owner)]),
    )
  } catch (error) {
    console.error('Failed to load board tiles:', error)
    errorMessage.value = 'Không tải được bàn cờ. Kiểm tra backend và PostgreSQL rồi thử lại.'
  } finally {
    loading.value = false
  }
}

function formatMoney(value) {
  return `${new Intl.NumberFormat('vi-VN').format(value)} ₫`
}

function compactMoney(value) {
  return `${(value / 1000000).toLocaleString('vi-VN')} tr`
}

function ownerName(tileId) {
  const ownerIndex = owners.value[tileId]
  return ownerIndex === undefined ? 'Chưa có chủ' : players.value[ownerIndex].name
}

function ownedCount(playerIndex) {
  return Object.values(owners.value).filter((ownerIndex) => ownerIndex === playerIndex).length
}

function addLog(text) {
  logs.value = [
    ...logs.value,
    {
      id: nextLogId.value++,
      text,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]
}

function changeCash(playerIndex, amount) {
  players.value = players.value.map((player, index) =>
    index === playerIndex ? { ...player, cash: player.cash + amount } : player,
  )
}

function keepPreview() {
  if (hoverTimer.value !== null) {
    clearTimeout(hoverTimer.value)
    hoverTimer.value = null
  }
}

function closePreview() {
  keepPreview()
  hoverTimer.value = window.setTimeout(() => {
    hovered.value = null
    hoverTimer.value = null
  }, 180)
}

function preview({ id, element }) {
  const tile = tiles.value.find((item) => item.id === id)
  if (!tile?.city) {
    hovered.value = null
    return
  }

  keepPreview()
  const rect = element.getBoundingClientRect()
  const width = Math.min(360, window.innerWidth - 24)
  const x = rect.right + width + 20 < window.innerWidth ? rect.right + 10 : Math.max(12, rect.left - width - 10)
  const y = Math.max(12, Math.min(rect.top - 100, window.innerHeight - 670))
  hovered.value = { id, x, y }
}

function selectTile(tileId) {
  keepPreview()
  hovered.value = null
  auction.value = false
  selected.value = tileId
}

function closeSelected() {
  selected.value = null
  auction.value = false
}

function roll() {
  if (phase.value !== 'ready' || !tiles.value.length) return

  const currentPlayer = active.value
  const currentTurn = turn.value
  if (currentPlayer.skip) {
    players.value = players.value.map((player, index) =>
      index === currentTurn ? { ...player, skip: false } : player,
    )
    phase.value = 'done'
    addLog(`${currentPlayer.name} nghỉ một lượt tại Trạm dừng.`)
    return
  }

  phase.value = 'rolling'
  const values = [Math.ceil(Math.random() * 6), Math.ceil(Math.random() * 6)]
  dice.value = values
  const steps = values[0] + values[1]

  for (let step = 1; step <= steps; step += 1) {
    timers.push(
      window.setTimeout(() => {
        const position = (currentPlayer.pos + step) % tiles.value.length
        players.value = players.value.map((player, index) =>
          index === currentTurn ? { ...player, pos: position } : player,
        )

        if (position === 0) {
          changeCash(currentTurn, 2000000)
          addLog(`${currentPlayer.name} qua Xuất phát, nhận 2.000.000 ₫.`)
        }

        if (step !== steps) return

        const tile = tiles.value.find((item) => item.id === position)
        phase.value = 'done'
        addLog(`${currentPlayer.name} tới ${tile.name}.`)

        if (tile.kind === 'city') {
          if (!currentPlayer.isBot) selectTile(position)
          const ownerIndex = owners.value[position]
          if (ownerIndex !== undefined && ownerIndex !== currentTurn) {
            const rent = tile.price * 0.15 * (1 + (buildings.value[position] || 0))
            changeCash(currentTurn, -rent)
            changeCash(ownerIndex, rent)
            addLog(`${currentPlayer.name} trả ${formatMoney(rent)} tiền thuê cho ${players.value[ownerIndex].name}.`)
          }
        } else if (['chance', 'event', 'challenge'].includes(tile.kind)) {
          selected.value = null
          flipped.value = false
          if (currentPlayer.isBot) applyCardReward()
          else card.value = true
        } else if (tile.kind === 'tax') {
          changeCash(currentTurn, -500000)
          addLog(`${currentPlayer.name} đóng phí 500.000 ₫.`)
        } else if (tile.kind === 'festival') {
          changeCash(currentTurn, 1000000)
          addLog(`${currentPlayer.name} nhận thưởng Lễ hội 1.000.000 ₫.`)
        } else if (tile.kind === 'rest') {
          players.value = players.value.map((player, index) =>
            index === currentTurn ? { ...player, skip: true } : player,
          )
        } else if (tile.kind === 'travel') {
          if (!currentPlayer.isBot) selectTile(position)
        }
      }, 650 + step * 190),
    )
  }
}

function buy(tileId, bidder = turn.value, offeredPrice = null) {
  const tile = tiles.value.find((item) => item.id === tileId)
  const price = offeredPrice ?? tile?.price
  if (!tile || tile.kind !== 'city' || owners.value[tileId] !== undefined || players.value[bidder].cash < price) return

  owners.value = { ...owners.value, [tileId]: bidder }
  changeCash(bidder, -price)
  addLog(
    `${players.value[bidder].name} ${auction.value ? 'thắng đấu giá' : 'mua'} ${tile.name} với giá ${formatMoney(price)}.`,
  )
  closeSelected()
}

function nextTurn() {
  if (phase.value !== 'done') return
  if (turn.value === players.value.length - 1) round.value += 1
  turn.value = (turn.value + 1) % players.value.length
  phase.value = 'ready'
  closeSelected()
}

function finishBotTurn() {
  if (!active.value?.isBot || phase.value !== 'done') return

  const tile = currentTile.value
  if (tile?.kind === 'city' && owners.value[tile.id] === undefined && active.value.cash >= tile.price) {
    buy(tile.id)
  } else if (tile?.kind === 'travel') {
    const destinations = tiles.value.filter((destination) => destination.kind === 'city')
    const destination = destinations[Math.floor(Math.random() * destinations.length)]
    if (destination) {
      players.value = players.value.map((player, index) =>
        index === turn.value ? { ...player, pos: destination.id } : player,
      )
      addLog(`${active.value.name} bay tới ${destination.name}.`)
    }
  }

  nextTurn()
}

function buildSelected() {
  const tile = selectedTile.value
  if (!tile || owners.value[tile.id] !== turn.value || (buildings.value[tile.id] || 0) >= 3) return

  buildings.value = { ...buildings.value, [tile.id]: (buildings.value[tile.id] || 0) + 1 }
  changeCash(turn.value, -tile.price * 0.5)
  addLog(`${active.value.name} nâng cấp công trình tại ${tile.name}.`)
}

function travelTo(event) {
  const position = Number(event.target.value)
  const destination = tiles.value.find((tile) => tile.id === position)
  if (!destination) return

  players.value = players.value.map((player, index) =>
    index === turn.value ? { ...player, pos: position } : player,
  )
  addLog(`${active.value.name} bay tới ${destination.name}.`)
  selected.value = position
}

function applyCardReward() {
  if (!currentTile.value) return
  const amount =
    currentTile.value.kind === 'event'
      ? -300000
      : currentTile.value.kind === 'challenge'
        ? 200000
        : 500000
  changeCash(turn.value, amount)
  addLog(`${active.value.name} rút thẻ: ${amount > 0 ? 'nhận' : 'trả'} ${formatMoney(Math.abs(amount))}.`)
}

function flipCard() {
  if (flipped.value || !currentTile.value) return

  flipped.value = true
  applyCardReward()
}

function submitMessage() {
  const text = message.value.trim()
  if (!text) return
  messages.value = [...messages.value, `Bạn: ${text}`]
  message.value = ''
}

function closeHoverOnEscape(event) {
  if (event.key === 'Escape') hovered.value = null
}

function closeHoverOnResize() {
  hovered.value = null
}

watch(
  messages,
  (value) => {
    try {
      localStorage.setItem('vietnam-board-chat', JSON.stringify(value))
    } catch {
      // Chat remains usable when browser storage is disabled.
    }
  },
  { deep: true },
)

watch([turn, phase, loading], ([playerTurn, currentPhase, isLoading]) => {
  if (botTimer.value !== null) {
    clearTimeout(botTimer.value)
    botTimer.value = null
  }

  if (isLoading || !players.value[playerTurn]?.isBot) return

  if (currentPhase === 'ready') {
    botTimer.value = window.setTimeout(roll, 900)
  } else if (currentPhase === 'done') {
    botTimer.value = window.setTimeout(finishBotTurn, 700)
  }
})

onMounted(() => {
  loadBoard()
  document.addEventListener('keydown', closeHoverOnEscape)
  window.addEventListener('resize', closeHoverOnResize)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', closeHoverOnEscape)
  window.removeEventListener('resize', closeHoverOnResize)
  keepPreview()
  if (botTimer.value !== null) clearTimeout(botTimer.value)
  timers.forEach(clearTimeout)
})
</script>

<template>
  <div class="min-h-screen overflow-x-hidden bg-[#f7f5ee] font-sans text-[#31463d]">
    <header class="flex h-16 items-center justify-between border-b border-[#e4e6db] bg-[#fffdf8] px-5 lg:px-9">
      <a href="/" class="flex items-center gap-3" aria-label="Bàn cờ Việt Nam" @click.prevent>
        <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c9513c] text-[#ffedb9] shadow-sm">
          <GameIcon name="flag" class="h-6 w-6" />
        </div>
        <div class="flex items-baseline gap-2">
          <h1 class="text-lg font-extrabold tracking-tight">
            Bàn cờ <span class="text-[#c6533e]">Việt Nam</span>
          </h1>
          <p class="hidden text-[10px] tracking-[.12em] text-stone-600 xl:block">
            ĐI MUÔN NƠI · XÂY CƠ NGHIỆP
          </p>
        </div>
      </a>

      <div class="flex items-center gap-2 sm:gap-3">
        <span class="mr-2 hidden items-center gap-2 rounded-full bg-[#edf3e9] px-4 py-2 text-sm font-medium md:flex xl:mr-5">
          <span class="h-2 w-2 rounded-full bg-[#4d8264]"></span>
          Phòng bạn bè
          <span class="ml-2 text-stone-600">#VN2024</span>
        </span>
        <div class="mr-1 text-center sm:mr-3">
          <p class="text-xs text-stone-600">LƯỢT CHƠI</p>
          <p class="font-bold">{{ round.toString().padStart(2, '0') }} <span class="font-normal text-stone-600">/ 30</span></p>
        </div>
        <button
          type="button"
          aria-label="Cài đặt"
          class="flex w-11 items-center justify-center border border-[#e3e5db] bg-white"
          :class="control"
          @click="panel = 'settings'"
        >
          <GameIcon name="settings" />
        </button>
        <button
          type="button"
          aria-label="Mở trò chuyện"
          class="flex w-11 items-center justify-center border border-[#e3e5db] bg-white"
          :class="control"
          @click="panel = 'chat'"
        >
          <GameIcon name="chat" />
        </button>
      </div>
    </header>

    <nav class="mx-4 mt-4 flex gap-2 lg:hidden" aria-label="Khu vực trò chơi" role="tablist">
      <button
        v-for="tab in [
          { id: 'board', label: 'Bàn cờ' },
          { id: 'players', label: 'Người chơi' },
          { id: 'actions', label: 'Hành động' },
        ]"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="mobileTab === tab.id"
        :class="[
          control,
          'flex-1 px-3 text-sm font-semibold',
          mobileTab === tab.id ? 'bg-[#2c6656] text-white' : 'bg-white',
        ]"
        @click="mobileTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </nav>

    <LobbyEntry
      v-if="room.status === 'entry'"
      @create-room="handleCreateRoom"
      @join-room="handleJoinRoom"
    />

    <LobbyRoom
      v-else-if="room.status === 'lobby'"
      :room="room"
      :players="lobbyPlayers"
      :current-user="currentUser"
      :is-host="isHost"
      :can-start="canStart"
      :start-disabled-reason="startDisabledReason"
      @add-bot="addBot"
      @remove-bot="removeBot"
      @toggle-ready="toggleReady"
      @start-game="handleStartFromLobby"
      @leave-room="leaveToEntry"
    />

    <main v-else class="mx-auto grid max-w-[1600px] items-start gap-4 px-2 py-3 lg:items-stretch lg:h-[calc(100dvh-var(--header-h))] lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_280px] lg:overflow-hidden lg:px-3 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-5">
      <section :class="mobileTab === 'board' || mobileTab === 'players' ? 'block' : 'hidden'" class="game-column min-w-0 lg:flex lg:flex-1 lg:flex-col lg:min-h-0">
        <div class="players-bar mb-2.5 flex shrink-0 gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0" aria-label="Thanh người chơi">
          <button
            v-for="(player, index) in players"
            :key="player.name"
            type="button"
            class="flex min-w-[180px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition hover:brightness-95 lg:min-w-0"
            :class="turn === index ? 'border-[#c95442] bg-[#fff5f0] shadow-sm' : 'border-[#e4e6dc] bg-[#fffdf8]'"
            @click="selectedPlayerIndex = index"
          >
            <span
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              :style="{ backgroundColor: colors[index] }"
            >
              <GameIcon :name="player.token" class="h-4 w-4" />
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span class="truncate text-xs font-bold text-[#213529]">{{ player.name }}</span>
                <span v-if="player.isBot" class="rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-semibold text-stone-700">Bot</span>
                <span v-if="turn === index" class="rounded bg-[#c95442] px-1.5 py-0.5 text-[10px] font-bold text-white">Lượt</span>
              </div>
              <div class="mt-0.5 flex items-center justify-between text-[11px] text-stone-600">
                <span class="font-semibold text-[#34745d]">{{ formatMoney(player.cash) }}</span>
                <span>{{ ownedCount(index) }} TP</span>
              </div>
            </div>
          </button>
        </div>
        <div v-if="loading" class="grid min-h-64 place-items-center rounded-2xl bg-white text-stone-600" role="status">
          Đang tải bàn cờ…
        </div>
        <div v-else-if="errorMessage" class="grid min-h-64 place-content-center gap-3 rounded-2xl bg-white p-6 text-center" role="alert">
          <p>{{ errorMessage }}</p>
          <button type="button" class="rounded-xl bg-[#386b58] px-4 py-2 font-semibold text-white" @click="loadBoard">
            Thử tải lại
          </button>
        </div>
        <GameBoard
          v-else
          :tiles="boardTiles"
          :players="players"
          :owners="owners"
          :colors="colors"
          :active="active"
          :turn="turn"
          :selected="selected"
          :dice="dice"
          :phase="phase"
          :sound="sound"
          @select="selectTile"
          @preview="preview"
          @close-preview="closePreview"
        />
      </section>

      <aside :class="mobileTab === 'actions' ? 'block' : 'hidden'" class="min-w-0 space-y-5 lg:block lg:min-h-0 lg:overflow-y-auto">
        <section class="rounded-2xl border border-[#e1e5d9] bg-[#fffdf8] p-5">
          <h2 class="flex items-center gap-2 font-bold">
            <GameIcon name="flag" class="h-4 w-4 text-[#a27848]" />
            Hành động
          </h2>
          <div class="mb-4 mt-5 flex items-center gap-2 rounded-xl bg-[#f4efdf] px-3 py-3 text-sm">
            <span class="h-2 w-2 rounded-full" :style="{ background: colors[turn] }"></span>
            <span>Lượt của <b>{{ isMyTurn ? 'bạn' : active.name }}</b></span>
          </div>

          <button
            type="button"
            :disabled="!isMyTurn || phase !== 'ready' || loading"
            :class="control"
            class="flex w-full items-center justify-center gap-2 bg-[#c35a42] px-3 py-3 font-bold text-white shadow-[0_3px_0_#a84733]"
            @click="roll"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.7">
              <rect x="3" y="3" width="18" height="18" rx="4"></rect>
              <circle cx="8" cy="8" r="1" fill="currentColor"></circle>
              <circle cx="16" cy="8" r="1" fill="currentColor"></circle>
              <circle cx="12" cy="12" r="1" fill="currentColor"></circle>
              <circle cx="8" cy="16" r="1" fill="currentColor"></circle>
              <circle cx="16" cy="16" r="1" fill="currentColor"></circle>
            </svg>
            {{ phase === 'rolling' ? 'Đang di chuyển…' : 'Tung xúc xắc' }}
          </button>
          <p class="mb-5 mt-3 text-center text-xs text-stone-600" aria-live="polite">
            {{
              !isMyTurn
                ? `Đang chờ ${active.name} ...`
                : phase === 'ready'
                  ? 'May mắn đang chờ phía trước!'
                  : `Kết quả: ${dice[0]} + ${dice[1]} = ${dice[0] + dice[1]} bước`
            }}
          </p>

          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              :disabled="!isMyTurn || !canBuy || active.cash < currentTile?.price"
              :class="control"
              class="flex items-center justify-center gap-2 border border-[#cedace] bg-[#edf3e8] text-sm font-semibold"
              @click="buy(currentTile.id)"
            >
              <GameIcon name="home" class="h-4 w-4" />
              Mua
            </button>
            <button
              type="button"
              :disabled="!isMyTurn || !canBuy"
              :class="control"
              class="border border-[#dedfd5] text-sm font-semibold"
              @click="nextTurn"
            >
              Bỏ qua
            </button>
          </div>
          <button
            type="button"
            :disabled="!isMyTurn || phase !== 'done'"
            :class="control"
            class="mt-3 flex w-full items-center justify-center gap-2 bg-[#386b58] text-sm font-semibold text-white"
            @click="nextTurn"
          >
            Kết thúc lượt
            <GameIcon name="arrow" class="h-4 w-4" />
          </button>
        </section>

        <section class="overflow-hidden rounded-2xl border border-[#e1e5d9] bg-[#fffdf8]">
          <div class="flex items-center justify-between border-b border-[#eeeee5] p-4">
            <h2 class="flex items-center gap-2 font-bold">
              <GameIcon name="chat" class="h-4 w-4 text-[#7e8469]" />
              Nhật ký
            </h2>
            <span class="flex items-center gap-1.5 text-xs text-stone-600">
              <span class="h-1.5 w-1.5 rounded-full bg-[#5d9174]"></span>
              Trực tiếp
            </span>
          </div>
          <div aria-live="polite" class="flex h-[285px] flex-col-reverse overflow-y-auto px-4">
            <div>
              <div v-for="log in logs" :key="log.id" class="flex gap-3 border-b border-[#eeeee6] py-4 last:border-0">
                <span
                  class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                  :class="log.id % 2 ? 'bg-[#f5ead8] text-[#ac8445]' : 'bg-[#eaf0e3] text-[#5e8068]'"
                >
                  <GameIcon :name="log.id % 2 ? 'star' : 'home'" class="h-3 w-3" />
                </span>
                <div>
                  <p class="text-sm leading-relaxed">{{ log.text }}</p>
                  <p class="mt-1 text-xs text-stone-600">{{ log.time }}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <div class="flex items-center justify-center gap-2 text-xs text-stone-600">
          <span class="h-1.5 w-1.5 rounded-full bg-[#6e9575]"></span>
          Bản chơi thử · Dữ liệu trong phiên
        </div>
      </aside>
    </main>

    <footer class="mx-auto flex max-w-[1544px] flex-wrap items-center justify-between gap-3 border-t border-[#e2e4d8] px-5 py-4 text-xs text-stone-600 lg:hidden">
      <span>Mỗi điểm đến, một cơ hội. Mỗi hành trình, một câu chuyện.</span>
      <span class="flex items-center gap-2">
        <GameIcon name="flag" class="h-3.5 w-3.5 text-[#b75942]" />
        Tự hào khám phá Việt Nam
      </span>
    </footer>

    <GameModal
      v-if="selectedTile"
      :title="auction ? 'Đấu giá thành phố' : selectedTile.name"
      @close="closeSelected"
    >
      <div v-if="selectedTile.city" class="mb-5">
        <TileDetails
          :city="selectedTile.city"
          :owner="ownerName(selectedTile.id)"
          :level="buildings[selectedTile.id] || 0"
        />
      </div>
      <div v-else class="mb-4 overflow-hidden rounded-xl bg-[#eaf0df]">
        <Landscape small />
      </div>

      <template v-if="isMyTurn && selectedTile.kind === 'city' && active.pos === selectedTile.id && phase === 'done' && owners[selectedTile.id] === undefined">
        <div v-if="auction" class="space-y-2">
          <p class="mb-3 text-sm">Giá khởi điểm: {{ formatMoney(selectedTile.price * 0.8) }}. Chọn người nhận đấu giá:</p>
          <button
            v-for="(player, index) in players"
            :key="player.name"
            type="button"
            :disabled="player.cash < selectedTile.price * 0.8"
            :class="control"
            class="w-full bg-[#e9efdf] px-3 text-sm font-semibold"
            @click="buy(selectedTile.id, index, selectedTile.price * 0.8)"
          >
            {{ player.name }} · Trả {{ compactMoney(selectedTile.price * 0.8) }}
          </button>
        </div>
        <div v-else class="flex gap-3">
          <button
            type="button"
            :disabled="active.cash < selectedTile.price"
            :class="control"
            class="flex-1 bg-[#be5942] font-bold text-white"
            @click="buy(selectedTile.id)"
          >
            Mua thành phố
          </button>
          <button
            type="button"
            :class="control"
            class="flex-1 border border-[#d5dacb] font-semibold"
            @click="auction = true"
          >
            Đấu giá
          </button>
        </div>
      </template>

      <button
        v-if="isMyTurn && selectedTile.kind === 'city' && owners[selectedTile.id] === turn && (buildings[selectedTile.id] || 0) < 3"
        type="button"
        :disabled="active.cash < selectedTile.price * 0.5"
        :class="control"
        class="mt-3 w-full bg-[#386b58] text-sm font-bold text-white"
        @click="buildSelected"
      >
        Xây công trình · {{ compactMoney(selectedTile.price * 0.5) }}
      </button>

      <select
        v-if="isMyTurn && selectedTile.kind === 'travel' && active.pos === selectedTile.id && phase === 'done'"
        aria-label="Chọn điểm bay"
        class="min-h-11 w-full rounded-lg border p-2 text-sm"
        value=""
        @change="travelTo"
      >
        <option value="" disabled>Chọn thành phố muốn bay tới</option>
        <option v-for="tile in tiles.filter((item) => item.kind === 'city')" :key="tile.id" :value="tile.id">
          {{ tile.name }}
        </option>
      </select>

      <p v-if="active.pos !== selectedTile.id" class="mt-3 text-center text-sm text-stone-600">
        Ghé thăm điểm đến để đầu tư và khám phá.
      </p>
    </GameModal>

    <GameModal v-if="card && currentTile" title="Một bất ngờ trên hành trình" @close="card = false">
      <button
        type="button"
        class="flex min-h-64 w-full flex-col items-center justify-center gap-4 border-2 border-[#d5af65] bg-[#f6ebcd] p-7 text-center"
        :class="control"
        @click="flipCard"
      >
        <GameIcon :name="flipped ? 'gift' : 'star'" class="h-14 w-14 text-[#a77b33]" />
        <b class="text-xl">
          {{
            flipped
              ? currentTile.kind === 'event'
                ? 'Hành lý quá cân!'
                : currentTile.kind === 'challenge'
                  ? 'Hoàn thành thử thách!'
                  : 'Du lịch xanh, nhận quà!'
              : 'Điều gì đang chờ bạn?'
          }}
        </b>
        <span class="text-sm">
          {{
            flipped
              ? currentTile.kind === 'event'
                ? 'Trả thêm 300.000 ₫ phí hành lý.'
                : currentTile.kind === 'challenge'
                  ? 'Bạn nhận 200.000 ₫ cho chuyến đi.'
                  : 'Nhận 500.000 ₫ từ quỹ du lịch xanh.'
              : 'Nhấn để lật thẻ và khám phá'
          }}
        </span>
      </button>
    </GameModal>

    <GameModal
      v-if="panel"
      :title="panel === 'settings' ? 'Cài đặt hành trình' : 'Trò chuyện cùng bạn bè'"
      @close="panel = null"
    >
      <template v-if="panel === 'settings'">
        <button
          type="button"
          :aria-pressed="sound"
          :class="control"
          class="flex w-full items-center justify-between bg-[#edf1e5] px-4 text-sm"
          @click="sound = !sound"
        >
          <span>Hiệu ứng giao diện</span>
          <b>{{ sound ? 'Bật' : 'Tắt' }}</b>
        </button>
        <p class="mt-4 text-sm leading-relaxed text-stone-600">
          Bạn chơi cùng 3 bot tự động trên thiết bị này; ván chơi chưa được đồng bộ với phòng trực tuyến.
        </p>
      </template>
      <template v-else>
        <div class="mb-4 max-h-60 space-y-3 overflow-auto">
          <p v-for="(text, index) in messages" :key="`${index}-${text}`" class="rounded-xl bg-[#edf1e5] p-3 text-sm">
            {{ text }}
          </p>
        </div>
        <form class="flex gap-2" @submit.prevent="submitMessage">
          <label class="sr-only" for="chat-message">Tin nhắn</label>
          <input
            id="chat-message"
            v-model="message"
            aria-label="Tin nhắn"
            placeholder="Gửi lời chào…"
            class="min-h-11 min-w-0 flex-1 rounded-xl border border-stone-300 px-3 text-sm focus-visible:outline-teal-700"
          />
          <button type="submit" :class="control" class="bg-[#386b58] px-4 text-sm text-white">Gửi</button>
        </form>
        <p class="mt-3 text-xs text-stone-600">Trò chuyện mẫu, chỉ hiển thị trong phiên này.</p>
      </template>
    </GameModal>

    <aside
      v-if="hovered && hoveredTile?.city && !selectedTile && !panel && !card"
      :aria-label="`Chi tiết ${hoveredTile.name}`"
      :style="{ left: `${hovered.x}px`, top: `${hovered.y}px` }"
      class="fixed z-40 max-h-[calc(100dvh-24px)] w-[360px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-2xl border border-[#d8dece] bg-[#fffdf7] p-4 shadow-2xl"
      @pointerenter="keepPreview"
      @pointerleave="closePreview"
    >
      <div class="mb-2 flex items-center justify-between">
        <span class="text-xs font-semibold text-stone-600">KHÁM PHÁ ĐIỂM ĐẾN</span>
        <button
          type="button"
          aria-label="Đóng xem nhanh"
          :class="control"
          class="w-11 text-xl"
          @click="hovered = null"
        >
          ×
        </button>
      </div>
      <TileDetails
        :city="hoveredTile.city"
        :owner="ownerName(hoveredTile.id)"
        :level="buildings[hoveredTile.id] || 0"
      />
      <button
        type="button"
        :class="control"
        class="mt-3 w-full bg-[#386b58] text-sm font-bold text-white"
        @click="selectTile(hoveredTile.id)"
      >
        Mở thẻ thành phố
      </button>
    </aside>

    <div
      v-if="selectedPlayerIndex !== null && players[selectedPlayerIndex]"
      class="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      @click.self="selectedPlayerIndex = null"
    >
      <div class="w-full max-w-sm rounded-2xl border border-[#dce1d1] bg-[#fffefa] p-5 shadow-xl">
        <div class="flex items-center justify-between gap-3 border-b border-[#e8e7dc] pb-3">
          <div class="flex items-center gap-2.5">
            <span
              class="flex h-9 w-9 items-center justify-center rounded-full text-white"
              :style="{ backgroundColor: colors[selectedPlayerIndex] }"
            >
              <GameIcon :name="players[selectedPlayerIndex].token" class="h-4 w-4" />
            </span>
            <div>
              <h3 class="text-sm font-bold text-[#213529]">{{ players[selectedPlayerIndex].name }}</h3>
              <p class="text-xs text-stone-600">{{ formatMoney(players[selectedPlayerIndex].cash) }}</p>
            </div>
          </div>
          <button
            type="button"
            class="rounded-lg px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100"
            @click="selectedPlayerIndex = null"
          >
            Đóng
          </button>
        </div>
        <div class="mt-3">
          <p class="text-xs font-bold uppercase tracking-wider text-stone-500">
            Thành phố sở hữu ({{ ownedCount(selectedPlayerIndex) }})
          </p>
          <ul v-if="ownedCount(selectedPlayerIndex) > 0" class="mt-2 max-h-48 space-y-1.5 overflow-y-auto text-xs text-[#2f493b]">
            <li
              v-for="tile in tiles.filter((t) => owners[t.id] === selectedPlayerIndex)"
              :key="tile.id"
              class="flex items-center justify-between rounded-lg bg-[#f4f7f0] px-2.5 py-1.5"
            >
              <span class="font-semibold">{{ tile.name }}</span>
              <span class="text-stone-600">{{ formatMoney(tile.price || 0) }}</span>
            </li>
          </ul>
          <p v-else class="mt-2 text-xs text-stone-500">Chưa sở hữu thành phố nào.</p>
        </div>
      </div>
    </div>

    <div
      v-if="showBackToLobbyConfirm"
      class="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div class="w-full max-w-sm rounded-2xl border border-[#dce1d1] bg-[#fffefa] p-5 shadow-xl">
        <h3 class="text-base font-bold text-[#274c3d]">Rời ván và về phòng chờ?</h3>
        <p class="mt-1.5 text-sm text-stone-600">Tiến trình ván hiện tại sẽ tạm dừng khi quay lại phòng chờ.</p>
        <div class="mt-4 flex justify-end gap-2">
          <button
            type="button"
            class="rounded-xl border border-[#d5dfd0] bg-[#f4f7f0] px-4 py-2 text-xs font-semibold text-[#2f493b]"
            @click="showBackToLobbyConfirm = false"
          >
            Ở lại
          </button>
          <button
            type="button"
            class="rounded-xl bg-[#c95442] px-4 py-2 text-xs font-semibold text-white"
            @click="showBackToLobbyConfirm = false; backToLobby()"
          >
            Về phòng chờ
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
