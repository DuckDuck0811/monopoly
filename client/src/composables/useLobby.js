import { computed, reactive, ref } from 'vue'

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const MAX_PLAYERS = 4

export const TOKEN_PRESETS = [
  { id: 'coral', color: 'coral', hex: '#c95442', symbol: '★', label: 'Đỏ cờ' },
  { id: 'blue', color: 'blue', hex: '#3b82f6', symbol: '◆', label: 'Xanh dương' },
  { id: 'gold', color: 'gold', hex: '#d29a4d', symbol: '▲', label: 'Vàng' },
  { id: 'violet', color: 'violet', hex: '#8b5cf6', symbol: '●', label: 'Tím' },
]

const BOT_NAMES = ['Bot Sao Mai', 'Bot Tràng An', 'Bot Cửu Long', 'Bot Bến Thành']

function generateRoomCode() {
  let code = ''
  for (let i = 0; i < 6; i += 1) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
  }
  return code
}

function makeInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'NC'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function useLobby() {
  const room = reactive({
    code: '',
    hostId: '',
    status: 'entry', // 'entry' | 'lobby' | 'playing'
  })

  const players = ref([])
  const currentUserId = ref('player-1')
  const demoRoomSnapshot = ref(null)

  const currentUser = computed(() =>
    players.value.find((p) => p.id === currentUserId.value) ?? null,
  )

  const isHost = computed(() => room.hostId === currentUserId.value)

  const canStart = computed(() => {
    if (!isHost.value) return false
    if (players.value.length < 2) return false
    return players.value
      .filter((p) => !p.isHost && p.type === 'human')
      .every((p) => p.ready)
  })

  const startDisabledReason = computed(() => {
    if (!isHost.value) return 'Chỉ chủ phòng mới có thể bắt đầu ván.'
    if (players.value.length < 2) return 'Cần tối thiểu 2 người chơi (kể cả bot) để bắt đầu.'
    const unreadyHumans = players.value.filter((p) => !p.isHost && p.type === 'human' && !p.ready)
    if (unreadyHumans.length > 0) return 'Đang chờ tất cả người chơi khác bấm Sẵn sàng.'
    return ''
  })

  function createRoom(displayName) {
    const cleanName = (displayName || '').trim().slice(0, 20) || 'Minh Anh'
    const code = generateRoomCode()
    const hostId = 'player-1'

    room.code = code
    room.hostId = hostId
    room.status = 'lobby'
    currentUserId.value = hostId

    players.value = [
      {
        id: hostId,
        name: cleanName,
        initials: makeInitials(cleanName),
        type: 'human',
        ready: true,
        tokenId: TOKEN_PRESETS[0].id,
        isHost: true,
      },
    ]

    demoRoomSnapshot.value = { code }
    return code
  }

  function joinRoom(codeInput, displayName) {
    const normalized = (codeInput || '').trim().toUpperCase()
    if (!/^[A-Z0-9]{6}$/.test(normalized)) {
      return { ok: false, error: 'Mã phòng phải gồm đúng 6 ký tự chữ hoặc số.' }
    }

    if (!demoRoomSnapshot.value || demoRoomSnapshot.value.code !== normalized) {
      return {
        ok: false,
        error: 'Không tìm thấy phòng (bản demo chỉ chạy trên máy này).',
      }
    }

    const cleanName = (displayName || '').trim().slice(0, 20) || 'Khách mới'
    const existing = players.value.find((p) => p.id === currentUserId.value)
    if (!existing && players.value.length < MAX_PLAYERS) {
      const usedTokens = new Set(players.value.map((p) => p.tokenId))
      const nextToken = TOKEN_PRESETS.find((t) => !usedTokens.has(t.id)) || TOKEN_PRESETS[0]
      const newId = `player-${Date.now()}`
      currentUserId.value = newId
      players.value.push({
        id: newId,
        name: cleanName,
        initials: makeInitials(cleanName),
        type: 'human',
        ready: false,
        tokenId: nextToken.id,
        isHost: false,
      })
    }

    room.status = 'lobby'
    return { ok: true }
  }

  function addBot() {
    if (!isHost.value || players.value.length >= MAX_PLAYERS) return
    const usedTokens = new Set(players.value.map((p) => p.tokenId))
    const nextToken = TOKEN_PRESETS.find((t) => !usedTokens.has(t.id)) || TOKEN_PRESETS[0]
    const usedNames = new Set(players.value.map((p) => p.name))
    const botName = BOT_NAMES.find((n) => !usedNames.has(n)) || `Bot ${players.value.length + 1}`

    players.value.push({
      id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: botName,
      initials: 'BT',
      type: 'bot',
      ready: true,
      tokenId: nextToken.id,
      isHost: false,
    })
  }

  function removeBot(botId) {
    if (!isHost.value) return
    players.value = players.value.filter((p) => !(p.id === botId && p.type === 'bot'))
  }

  function toggleReady() {
    const me = currentUser.value
    if (!me || me.isHost || me.type === 'bot') return
    me.ready = !me.ready
  }

  function startGame() {
    if (!canStart.value) return false
    room.status = 'playing'
    return true
  }

  function leaveToEntry() {
    room.code = ''
    room.hostId = ''
    room.status = 'entry'
    players.value = []
    demoRoomSnapshot.value = null
  }

  function backToLobby() {
    if (room.code) {
      room.status = 'lobby'
    } else {
      room.status = 'entry'
    }
  }

  return {
    room,
    players,
    currentUserId,
    currentUser,
    isHost,
    canStart,
    startDisabledReason,
    createRoom,
    joinRoom,
    addBot,
    removeBot,
    toggleReady,
    startGame,
    leaveToEntry,
    backToLobby,
  }
}
