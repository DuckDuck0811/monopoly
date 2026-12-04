<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  tile: { type: Object, required: true },
  selected: { type: Boolean, default: false },
  playersHere: { type: Array, default: () => [] },
  activePlayerName: { type: String, default: '' },
})

const failedTokens = ref({})

function onTokenError(name) {
  failedTokens.value[name] = true
}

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
const tooltipText = computed(() => {
  const name = props.tile.fullName || props.tile.name
  return props.tile.subtitle ? `${name} — ${props.tile.subtitle}` : name
})
const specialIcon = computed(() => {
  if (props.tile.name === 'Sân bay') return '✈️'
  if (props.tile.name === 'Bến xe') return '🚌'
  return specialIcons[props.tile.kind] || '📍'
})

function formatCompactPrice(value) {
  return `${(value / 1000000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} tr`
}
</script>

<template>
  <button
    class="board-tile"
    :class="[`tile--${tile.kind}`, { 'is-selected': selected }]"
    :style="{ '--tile-accent': regionColor, '--owner-color': ownerColor }"
    type="button"
    :title="tooltipText"
    :aria-pressed="selected"
    @click="$emit('select')"
  >
    <span v-if="tile.region" class="tile-accent" aria-hidden="true"></span>

    <template v-if="isCity">
      <div class="tile-top-row">
        <span class="landmark-icon" aria-hidden="true">{{ tile.artIcon || '📍' }}</span>
        <span v-if="tile.owner" class="owner-dot" :title="`Chủ sở hữu: ${tile.owner}`"></span>
      </div>

      <strong class="tile-name">{{ displayName }}</strong>

      <div class="tile-bottom-row">
        <div v-if="playersHere.length" class="player-tokens">
          <template v-for="p in playersHere" :key="p.name">
            <img
              v-if="p.imageSrc && !failedTokens[p.name]"
              :src="p.imageSrc"
              :alt="p.tokenAlt || p.name"
              :title="p.name"
              class="player-token-img"
              :class="{ 'is-active-token': p.name === activePlayerName }"
              @error="onTokenError(p.name)"
            />
            <span
              v-else
              class="player-token"
              :class="{ 'is-active-token': p.name === activePlayerName }"
              :style="{ background: p.hex }"
              :title="p.name"
            >{{ p.symbol }}</span>
          </template>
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
        <template v-for="p in playersHere" :key="p.name">
          <img
            v-if="p.imageSrc && !failedTokens[p.name]"
            :src="p.imageSrc"
            :alt="p.tokenAlt || p.name"
            :title="p.name"
            class="player-token-img"
            :class="{ 'is-active-token': p.name === activePlayerName }"
            @error="onTokenError(p.name)"
          />
          <span
            v-else
            class="player-token"
            :class="{ 'is-active-token': p.name === activePlayerName }"
            :style="{ background: p.hex }"
            :title="p.name"
          >{{ p.symbol }}</span>
        </template>
      </div>
    </template>
  </button>
</template>

<style scoped>
.board-tile {
  container-type: inline-size;
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
  align-items: stretch;
  justify-content: space-between;
  gap: 2px;
  overflow: hidden;
  padding: 6px 4px 4px;
  border: 1px solid #dde0d0;
  border-radius: 10px;
  background: #fffefa;
  color: #2f4236;
  cursor: pointer;
  text-align: center;
  box-shadow: 0 2px 5px rgb(40 58 44 / 4%);
  transition: border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease;
}

.board-tile:hover {
  z-index: 2;
  transform: translateY(-2px);
  border-color: var(--tile-accent);
  box-shadow: 0 6px 14px rgb(39 62 45 / 12%);
}

.board-tile.is-selected {
  z-index: 1;
  border-color: #c95442;
  box-shadow: inset 0 0 0 1.5px #c95442, 0 4px 10px rgb(201 84 66 / 14%);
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
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 20px;
  margin-top: 2px;
  flex-shrink: 0;
}

.landmark-icon {
  font-size: clamp(16px, 22cqw, 22px);
  line-height: 1;
}

.owner-dot {
  position: absolute;
  top: 0;
  right: 2px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--owner-color);
  box-shadow: 0 0 0 1.5px #fffefa;
}

.tile-name {
  font-size: clamp(10.5px, 13cqw, 13px);
  font-weight: 700;
  line-height: 1.15;
  color: #213529;
  word-break: break-word;
}

.tile-name--special {
  font-size: clamp(10px, 12cqw, 12px);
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
  font-size: clamp(10.5px, 12.5cqw, 12px);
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
  font-size: clamp(16px, 22cqw, 22px);
  line-height: 1;
}

.player-tokens {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  flex-wrap: wrap;
}

.player-token-img {
  width: 30px;
  height: 30px;
  object-fit: contain;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.35));
  transition: transform 180ms ease;
}

.player-token-img.is-active-token {
  transform: translateY(-2px) scale(1.1);
  filter: drop-shadow(0 0 3px #c95442) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4));
}

@media (prefers-reduced-motion: reduce) {
  .player-token-img {
    transition: none;
  }

  .player-token-img.is-active-token {
    transform: none;
  }
}

.player-token {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  color: #fff;
  font-size: 8px;
  font-weight: 700;
  border: 1px solid #fff;
  box-shadow: 0 1px 2px rgb(0 0 0 / 25%);
}

.tile--start { background: #eaf4e8; }
.tile--corner { background: #f5efe0; }
.tile--festival { background: #fdf0e6; }
.tile--chance { background: #edf5f8; }
.tile--event { background: #f6eff9; }
.tile--challenge { background: #fdf2f0; }
.tile--fee { background: #f7f3eb; }
.tile--transport { background: #eef3f7; }
</style>
