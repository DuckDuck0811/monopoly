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
  currentPlayer: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['select'])

const kindLabels = {
  start: 'Xuất phát',
  city: 'Địa danh',
  chance: 'Cơ hội',
  event: 'Bất ngờ',
  fee: 'Thu phí',
  transport: 'Di chuyển',
  corner: 'Điểm dừng',
  festival: 'Lễ hội',
  challenge: 'Thử thách',
}

const regionColors = {
  'Miền Bắc': '#628975',
  'Miền Trung': '#d29a4d',
  'Miền Nam': '#c96f5b',
}

const regionColor = computed(() => regionColors[props.tile.region] ?? '#628975')
const displayName = computed(() => props.tile.shortName || props.tile.name)
const accessibleLabel = computed(() => {
  const details = [props.tile.name, props.tile.subtitle, props.tile.price && formatPrice(props.tile.price)]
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
      { 'is-selected': selected, 'has-owner': tile.owner, 'has-player': currentPlayer },
    ]"
    :style="{ '--tile-accent': regionColor }"
    type="button"
    :aria-label="accessibleLabel"
    :aria-pressed="selected"
    @click="$emit('select')"
  >
    <span class="tile-accent" aria-hidden="true"></span>
    <span class="tile-kind">{{ kindLabels[tile.kind] || tile.kind }}</span>
    <strong class="tile-name">{{ displayName }}</strong>
    <span v-if="tile.subtitle" class="tile-subtitle">{{ tile.subtitle }}</span>
    <span v-if="tile.price" class="tile-price">{{ formatCompactPrice(tile.price) }}</span>
    <span
      v-if="tile.owner"
      class="owner-marker"
      :aria-label="`Chủ sở hữu: ${tile.owner}`"
      :title="tile.owner"
    >{{ tile.owner.split(' ').map((part) => part[0]).join('') }}</span>
    <span v-if="currentPlayer" class="player-marker" aria-label="Quân của Minh Anh">MA</span>
  </button>
</template>

<style scoped>
.board-tile {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  overflow: hidden;
  padding: 10px 4px 8px;
  border: 1px solid #e5e5d9;
  border-radius: 9px;
  background: #fffefa;
  color: #35483c;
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
  width: 100%;
  height: 6px;
  background: var(--tile-accent);
}

.tile-kind {
  color: #879083;
  font-size: clamp(0.52rem, 0.62vw, 0.66rem);
  font-weight: 700;
  letter-spacing: 0.05em;
  line-height: 1.15;
  text-transform: uppercase;
}

.tile-name {
  max-width: 100%;
  color: #31443a;
  font-size: clamp(0.62rem, 0.86vw, 0.83rem);
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.tile-subtitle {
  max-width: 100%;
  color: #788378;
  font-size: clamp(0.5rem, 0.64vw, 0.65rem);
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.tile-price {
  color: #4a7659;
  font-size: clamp(0.58rem, 0.72vw, 0.7rem);
  font-weight: 700;
  white-space: nowrap;
}

.owner-marker,
.player-marker {
  position: absolute;
  display: grid;
  width: 21px;
  height: 21px;
  place-items: center;
  border: 2px solid #fffefa;
  border-radius: 50%;
  color: #fff;
  font-size: 0.48rem;
  font-weight: 800;
}

.owner-marker {
  top: 8px;
  right: 3px;
  background: #5e7388;
}

.player-marker {
  bottom: 3px;
  left: 3px;
  background: #bf5847;
}

.tile--start,
.tile--corner {
  background: #f4edda;
}

.tile--chance,
.tile--event,
.tile--festival,
.tile--challenge {
  background: #fff7e6;
}

.tile--fee,
.tile--transport {
  background: #eef2ed;
}

.tile--start .tile-kind,
.tile--corner .tile-kind {
  color: #a15b46;
}

@media (prefers-reduced-motion: reduce) {
  .board-tile {
    transition: none;
  }
}
</style>
