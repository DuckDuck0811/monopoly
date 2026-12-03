<script setup>
import { computed } from 'vue'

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
})

defineEmits(['select'])

const specialIcons = {
  start: '🚩',
  chance: '❓',
  event: '⚡',
  fee: '💰',
  transport: '🚆',
  corner: '🛑',
  festival: '🏮',
  challenge: '🎯',
}

const regionColors = {
  'Miền Bắc': '#c95442',
  'Miền Trung': '#d29a4d',
  'Miền Nam': '#34745d',
}

const ownerColors = {
  'Minh Anh': '#c95442',
  'Hoàng Nam': '#3b82f6',
  'Quốc Bảo': '#d29a4d',
  'Thùy Linh': '#8b5cf6',
}

const isCity = computed(() => props.tile.kind === 'city')
const regionColor = computed(() => regionColors[props.tile.region] ?? '#628975')
const ownerColor = computed(() => ownerColors[props.tile.owner] ?? '#34745d')
const displayName = computed(() => props.tile.shortName || props.tile.name)
const tooltipText = computed(() => props.tile.fullName || props.tile.name)
const specialIcon = computed(() => {
  if (props.tile.name === 'Sân bay') return '✈️'
  if (props.tile.name === 'Bến xe') return '🚌'
  return specialIcons[props.tile.kind] || '📍'
})

const accessibleLabel = computed(() => {
  const details = [props.tile.fullName || props.tile.name, props.tile.subtitle, props.tile.price && formatPrice(props.tile.price)]
  if (props.tile.owner) details.push(`chủ ${props.tile.owner}`)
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
      { 'is-selected': selected, 'has-owner': tile.owner, 'has-player': playersHere.length > 0 },
    ]"
    :style="{ '--tile-accent': regionColor, '--owner-color': ownerColor }"
    type="button"
    :title="tooltipText"
    :aria-label="accessibleLabel"
    :aria-pressed="selected"
    @click="$emit('select')"
  >
    <span v-if="tile.region" class="tile-accent" aria-hidden="true"></span>

    <template v-if="isCity">
      <div class="tile-top-row">
        <span class="landmark-icon" aria-hidden="true" title="Địa danh">
          <svg viewBox="0 0 16 16" fill="none">
            <path d="M8 1.5a4.5 4.5 0 0 0-4.5 4.5c0 3.2 4.5 8.5 4.5 8.5s4.5-5.3 4.5-8.5A4.5 4.5 0 0 0 8 1.5Z" stroke="currentColor" stroke-width="1.5" />
            <circle cx="8" cy="6" r="1.4" fill="currentColor" />
          </svg>
        </span>
        <span
          v-if="tile.owner"
          class="owner-dot"
          :aria-label="`Chủ sở hữu: ${tile.owner}`"
          :title="`Chủ sở hữu: ${tile.owner}`"
        ></span>
      </div>

      <div class="tile-middle">
        <strong class="tile-name" :class="{ 'tile-name--compact': displayName.length > 9 }">{{ displayName }}</strong>
        <span v-if="tile.subtitle" class="tile-subtitle">{{ tile.subtitle }}</span>
      </div>

      <div class="tile-bottom-row">
        <div v-if="playersHere.length" class="player-tokens">
          <span
            v-for="p in playersHere"
            :key="p.name"
            class="player-token"
            :style="{ background: p.hex }"
            :title="p.name"
          >{{ p.symbol }}</span>
        </div>
        <span v-if="tile.price" class="tile-price">{{ formatCompactPrice(tile.price) }}</span>
      </div>
    </template>

    <template v-else>
      <div class="special-body">
        <span class="special-icon" aria-hidden="true">{{ specialIcon }}</span>
        <strong class="tile-name tile-name--special">{{ displayName }}</strong>
      </div>
      <div v-if="playersHere.length" class="player-tokens">
        <span
          v-for="p in playersHere"
          :key="p.name"
          class="player-token"
          :style="{ background: p.hex }"
          :title="p.name"
        >{{ p.symbol }}</span>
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
  display: inline-flex;
  width: 11px;
  height: 11px;
  color: var(--tile-accent);
}

.landmark-icon svg {
  width: 100%;
  height: 100%;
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

@container (max-height: 68px) {
  .tile-subtitle {
    display: none;
  }
}

.tile-bottom-row {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 2px;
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
  font-size: clamp(12px, 18cqw, 16px);
  line-height: 1;
}

.player-tokens {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  flex-wrap: wrap;
}

.player-token {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  color: #fff;
  font-size: 7.5px;
  font-weight: 700;
  border: 1px solid #fff;
  box-shadow: 0 1px 2px rgb(0 0 0 / 25%);
}

.tile--start {
  background: #eaf4e8;
}

.tile--corner {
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

.tile--fee {
  background: #f7f3eb;
}

.tile--transport {
  background: #eef3f7;
}
</style>
