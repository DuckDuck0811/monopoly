<script setup>
import { computed } from 'vue'
import GameIcon from './GameIcon.vue'

const props = defineProps({
  tile: {
    type: Object,
    required: true,
  },
  selected: {
    type: Boolean,
    default: false,
  },
  playersHere: {
    type: Array,
    default: () => [],
  },
  players: {
    type: Array,
    required: true,
  },
  owners: {
    type: Object,
    required: true,
  },
  colors: {
    type: Array,
    required: true,
  },
})

defineEmits(['select'])

const specialIcons = {
  start: 'flag',
  chance: 'gift',
  event: 'star',
  tax: 'coin',
  station: 'train',
  rest: 'cup',
  travel: 'plane',
  festival: 'lantern',
  challenge: 'cup',
}

const regionColors = {
  'Miền Bắc': '#c95442',
  'Miền Trung': '#d29a4d',
  'Miền Nam': '#34745d',
}

const isCity = computed(() => props.tile.kind === 'city')
const regionColor = computed(() => regionColors[props.tile.region] ?? '#628975')
const ownerIndex = computed(() => props.owners[props.tile.id])
const ownerName = computed(() =>
  ownerIndex.value === undefined ? props.tile.owner : props.players[ownerIndex.value]?.name,
)
const ownerColor = computed(() =>
  ownerIndex.value === undefined ? '#34745d' : props.colors[ownerIndex.value],
)
const displayName = computed(() => props.tile.shortName || props.tile.name)
const tooltipText = computed(() => {
  const name = props.tile.fullName || props.tile.name
  return props.tile.subtitle ? `${name} — ${props.tile.subtitle}` : name
})
const specialIcon = computed(() =>
  props.tile.name === 'Sân bay' ? 'plane' : specialIcons[props.tile.kind] || 'star',
)

const accessibleLabel = computed(() => {
  const details = [
    props.tile.fullName || props.tile.name,
    props.tile.landmark,
    props.tile.subtitle,
    props.tile.price && formatPrice(props.tile.price),
  ]
  if (ownerName.value) details.push(`chủ ${ownerName.value}`)
  if (props.playersHere.length) details.push(`người chơi: ${props.playersHere.map((player) => player.name).join(', ')}`)
  return details.filter(Boolean).join(', ')
})

function formatPrice(value) {
  return `${(value / 1000000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} triệu đồng`
}

function formatCompactPrice(value) {
  return `${(value / 1000000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} tr`
}
</script>

<template>
  <button
    class="board-tile"
    :class="[
      `tile--${tile.kind}`,
      { 'is-selected': selected, 'has-owner': ownerName, 'has-player': playersHere.length > 0 },
    ]"
    :style="{
      '--tile-accent': regionColor,
      '--owner-color': ownerColor,
      gridRow: tile.row,
      gridColumn: tile.column,
    }"
    type="button"
    :title="tooltipText"
    :aria-label="accessibleLabel"
    :aria-pressed="selected"
    @click="$emit('select')"
  >
    <span v-if="tile.region" class="tile-accent" aria-hidden="true"></span>

    <template v-if="isCity">
      <div class="tile-top-row">
        <svg
          v-if="tile.city?.shape"
          viewBox="0 0 24 24"
          class="landmark-icon"
          aria-hidden="true"
          :title="tile.landmark || 'Địa danh'"
        >
          <path :d="tile.city.shape" />
        </svg>
        <span v-else class="landmark-icon" aria-hidden="true" :title="tile.landmark || 'Địa danh'">
          <GameIcon :name="tile.icon || 'home'" />
        </span>
        <span
          v-if="ownerName"
          class="owner-dot"
          :aria-label="`Chủ sở hữu: ${ownerName}`"
          :title="`Chủ sở hữu: ${ownerName}`"
        ></span>
      </div>

      <div class="tile-middle">
        <strong class="tile-name" :class="{ 'tile-name--compact': displayName.length > 9 }">{{ displayName }}</strong>
        <span v-if="tile.subtitle" class="tile-subtitle">{{ tile.subtitle }}</span>
      </div>

      <div class="tile-bottom-row">
        <span v-if="tile.price" class="tile-price">{{ formatCompactPrice(tile.price) }}</span>
        <div v-if="playersHere.length" class="player-tokens" aria-label="Quân cờ trong ô">
          <span
            v-for="player in playersHere"
            :key="player.name"
            class="player-token"
            :style="{ background: player.color }"
            :title="player.name"
          >
            <GameIcon :name="player.token" class="player-token-icon" />
          </span>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="special-body">
        <GameIcon :name="specialIcon" class="special-icon" />
        <strong class="tile-name tile-name--special">{{ displayName }}</strong>
      </div>
      <div v-if="playersHere.length" class="player-tokens" aria-label="Quân cờ trong ô">
        <span
          v-for="player in playersHere"
          :key="player.name"
          class="player-token"
          :style="{ background: player.color }"
          :title="player.name"
        >
          <GameIcon :name="player.token" class="player-token-icon" />
        </span>
      </div>
    </template>
  </button>
</template>

<style scoped>
.board-tile {
  container-type: size;
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
  align-items: stretch;
  justify-content: space-between;
  gap: 2px;
  overflow: hidden;
  padding: 5px 4px 4px;
  border: 1px solid #e2e2d4;
  border-radius: 8px;
  background: #fffefa;
  color: #2f4236;
  cursor: pointer;
  text-align: center;
  transition: border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease;
}

.board-tile:hover {
  z-index: 2;
  transform: translateY(-2px);
  border-color: var(--tile-accent);
  box-shadow: 0 5px 12px rgb(39 62 45 / 12%);
}

.board-tile:focus-visible {
  z-index: 3;
  outline: 3px solid #b95042;
  outline-offset: 2px;
}

.board-tile.is-selected {
  z-index: 1;
  border-color: #ba5948;
  box-shadow: inset 0 0 0 1px #ba5948, 0 3px 9px rgb(48 64 48 / 10%);
}

.tile-accent {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--tile-accent);
}

.tile-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 11px;
  margin-top: 2px;
  flex-shrink: 0;
}

.landmark-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  color: var(--tile-accent);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.owner-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--owner-color);
  flex-shrink: 0;
  box-shadow: 0 0 0 1.5px #fffefa;
}

.tile-middle {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 0;
  gap: 1px;
}

.tile-name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: clamp(10.5px, 14cqw, 13.5px);
  font-weight: 700;
  line-height: 1.15;
  color: #213529;
  word-break: break-word;
}

.tile-name--compact {
  font-size: clamp(10px, 12.5cqw, 12px);
}

.tile-name--special {
  font-size: clamp(10px, 13cqw, 12.5px);
  line-height: 1.15;
}

.tile-subtitle {
  font-size: clamp(9.5px, 11cqw, 11px);
  line-height: 1.15;
  color: #5b6d60;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

@container (max-height: 76px) {
  .tile-subtitle {
    display: none;
  }
}

.tile-bottom-row {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 3px;
  flex-shrink: 0;
}

.tile-price {
  font-size: clamp(10.5px, 13cqw, 12.5px);
  font-weight: 700;
  color: #34745d;
  line-height: 1;
  white-space: nowrap;
}

.special-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-height: 0;
}

.special-icon {
  width: clamp(12px, 18cqw, 16px);
  height: clamp(12px, 18cqw, 16px);
  color: var(--tile-accent, #66816d);
}

.player-tokens {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1px;
  flex-wrap: nowrap;
  min-height: 12px;
  flex-shrink: 0;
}

.player-token {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
  flex-shrink: 0;
  border-radius: 50%;
  border: 1px solid #fff;
  box-shadow: 0 1px 2px rgb(0 0 0 / 25%);
}

.player-token-icon {
  width: 8px;
  height: 8px;
  color: #fff;
  stroke-width: 2;
}

.tile--start {
  background: #eaf4e8;
}

.tile--corner,
.tile--rest,
.tile--travel {
  background: #f5efe0;
}

.tile--festival {
  background: #fdf0e6;
}

.tile--chance {
  background: #edf5f8;
}

.tile--event {
  background: #f6eff9;
}

.tile--challenge {
  background: #fdf2f0;
}

.tile--fee,
.tile--tax {
  background: #f7f3eb;
}

.tile--transport,
.tile--station {
  background: #eef3f7;
}
</style>
