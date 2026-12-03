<script setup>
import { computed } from 'vue'
import CityArtwork from './CityArtwork.vue'
import GameIcon from './GameIcon.vue'

const props = defineProps({
  tile: {
    type: Object,
    required: true,
  },
  players: {
    type: Array,
    required: true,
  },
  owners: {
    type: Object,
    required: true,
  },
  buildings: {
    type: Object,
    required: true,
  },
  colors: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['select', 'preview', 'close-preview'])

const city = computed(() => props.tile.city)
const ownerIndex = computed(() => props.owners[props.tile.id])
const occupants = computed(() =>
  props.players
    .map((player, index) => ({ ...player, color: props.colors[index] }))
    .filter((player) => player.pos === props.tile.id),
)
const stripColor = computed(() => {
  if (city.value?.region === 'Bắc') return '#cf6b5c'
  if (city.value?.region === 'Trung') return '#ddb451'
  return '#69a88c'
})
const isCorner = computed(() => props.tile.id % 10 === 0)

function showPreview(event) {
  if (event.pointerType === 'mouse' && city.value) {
    emit('preview', { id: props.tile.id, element: event.currentTarget })
  }
}

function focusPreview(event) {
  if (city.value) emit('preview', { id: props.tile.id, element: event.currentTarget })
}
</script>

<template>
  <button
    type="button"
    :aria-label="`${city?.name || tile.shortName || tile.name}${city ? ', ' + city.tagline : ''}${tile.price ? ', ' + tile.price.toLocaleString('vi-VN') + ' đồng' : ''}${ownerIndex !== undefined ? ', chủ ' + players[ownerIndex].name : ''}`"
    :style="{
      gridRow: tile.row,
      gridColumn: tile.column,
      borderColor: ownerIndex !== undefined ? colors[ownerIndex] : '#dce0d2',
    }"
    class="relative flex min-h-11 min-w-0 flex-col items-center justify-center overflow-hidden rounded-[5px] border bg-[#fffdf6] px-[2px] pb-1 pt-1.5 text-center transition hover:z-20 hover:shadow-md focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-teal-700"
    :class="{ 'bg-[#f6eacf]': isCorner }"
    @pointerenter="showPreview"
    @pointerleave="emit('close-preview')"
    @focus="focusPreview"
    @blur="emit('close-preview')"
    @click="emit('select', tile.id)"
  >
    <span v-if="city" class="absolute inset-x-0 top-0 h-[5px]" :style="{ background: stripColor }"></span>
    <CityArtwork v-if="city" :city="city" />
    <GameIcon
      v-else
      :name="tile.icon"
      class="mb-0.5 h-[18px] w-[18px]"
      :class="{ 'text-[#a4771c]': tile.kind === 'chance', 'text-[#477568]': tile.kind !== 'chance' }"
    />
    <span class="w-full truncate font-bold leading-4" :class="city ? 'text-sm tracking-tight' : 'text-xs'">
      {{ tile.shortName || tile.name }}
    </span>
    <span v-if="city" class="w-full truncate text-xs leading-[14px] text-stone-600">{{ city.tagline }}</span>
    <span v-if="tile.price" class="text-xs leading-[14px] text-stone-600">
      {{ (tile.price / 1000000).toLocaleString('vi-VN') }} tr
    </span>
    <span
      v-if="buildings[tile.id]"
      class="absolute bottom-0 right-0 rounded-tl bg-[#e3ecdc] px-0.5 text-xs text-[#396849]"
    >
      {{ '▴'.repeat(buildings[tile.id]) }}
    </span>
    <span class="absolute inset-x-0 bottom-0 flex justify-center gap-0.5">
      <span
        v-for="player in occupants"
        :key="player.name"
        :title="player.name"
        :style="{ backgroundColor: player.color }"
        class="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-white shadow-md"
      >
        <GameIcon :name="player.token" class="h-3.5 w-3.5" />
      </span>
    </span>
  </button>
</template>
