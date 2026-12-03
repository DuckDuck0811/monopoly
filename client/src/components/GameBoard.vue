<script setup>
import { computed } from 'vue'
import BoardTile from './BoardTile.vue'
import GameIcon from './GameIcon.vue'
import Landscape from './Landscape.vue'

const props = defineProps({
  tiles: {
    type: Array,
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
  colors: {
    type: Array,
    required: true,
  },
  active: {
    type: Object,
    required: true,
  },
  turn: {
    type: Number,
    required: true,
  },
  selected: {
    type: Number,
    default: null,
  },
  dice: {
    type: Array,
    required: true,
  },
  phase: {
    type: String,
    required: true,
  },
  sound: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['roll', 'select', 'preview', 'close-preview'])

const playersAtTile = computed(() => {
  const grouped = new Map()
  props.players.forEach((player, index) => {
    const players = grouped.get(player.pos) ?? []
    players.push({ name: player.name, token: player.token, color: props.colors[index] })
    grouped.set(player.pos, players)
  })
  return grouped
})

const dotPositions = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}
</script>

<template>
  <section class="min-w-0">
    <div class="mb-2 flex h-5 items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="h-2 w-2 rounded-full bg-[#54846a]"></span>
        <h2 class="text-xs font-semibold">Hành trình khám phá Việt Nam</h2>
      </div>
      <span class="hidden text-[11px] text-stone-600 xl:block">40 điểm đến</span>
    </div>

    <div class="rounded-[20px] border border-[#dce1d1] bg-[#e5ebdc] p-1.5 shadow-[0_8px_30px_#3d513714] xl:p-2">
      <div
        class="mx-auto grid aspect-[13/9] w-[min(100%,calc((100dvh-160px)*13/9))] max-h-[calc(100dvh-160px)] min-h-0 min-w-0 grid-cols-[repeat(13,1fr)] grid-rows-[repeat(9,1fr)] gap-[4px]"
      >
        <div
          style="grid-row: 2 / 9; grid-column: 2 / 13"
          class="relative flex min-h-0 min-w-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#d1ddc9] bg-[#eef2e2] p-3"
        >
          <svg viewBox="0 0 400 500" aria-hidden="true" class="pointer-events-none absolute left-[6%] top-[6%] h-[82%] w-[40%] text-[#d7e2c9]">
            <path
              d="m85 15 60 15 30-14 22 36-12 24 35 30-12 25 19 29-4 35 23 40 8 42 31 30 18 45-4 47-29 40-43 27-33 34-27-5 20-40 41-39 17-38-9-31-30-39-24-53-23-38-27-32-16-45-30-14-31-20-25-1-18-29 20-30Z"
              fill="currentColor"
            />
            <circle cx="332" cy="235" r="4" fill="currentColor" />
            <circle cx="355" cy="325" r="5" fill="currentColor" />
          </svg>

          <div class="absolute left-5 top-5 flex items-center gap-1.5 text-xs font-medium text-[#647659]">
            <GameIcon name="pin" class="h-4 w-4" />
            CHUYẾN ĐI CỦA BẠN
          </div>

          <div class="relative z-10 mt-4 text-center">
            <p class="text-xs font-semibold tracking-[.25em] text-[#78815c]">MỘT VÒNG VIỆT NAM</p>
            <h2 class="mt-2 text-[clamp(22px,2.6vw,38px)] font-extrabold leading-tight tracking-tight text-[#345f4e]">
              Đi để khám phá.<br />
              <span class="text-[#bb6342]">Đầu tư để vươn xa.</span>
            </h2>
            <div class="mx-auto mt-4 h-px w-16 bg-[#c9d3b9]"></div>
          </div>

          <div class="relative z-10 mt-3 rounded-full border border-white bg-[#fffdf4]/90 px-4 py-2 text-sm font-medium">
            Lượt của
            <span :style="{ color: colors[turn] }" class="font-bold">{{ active.name }}</span>
            <span class="ml-1 inline-block h-2 w-2 rounded-full bg-[#bd7250]"></span>
          </div>

          <p
            v-if="phase === 'rolling' || phase === 'done'"
            aria-live="polite"
            class="relative z-20 mt-2 rounded-full bg-[#fffdf4]/95 px-3 py-1 text-xs font-semibold text-[#345f4e] shadow-sm"
          >
            {{
              phase === 'rolling'
                ? `${turn === 0 ? 'Bạn' : active.name} đang tới điểm dừng mới…`
                : `${turn === 0 ? 'Bạn' : active.name} đã tới ${tiles.find((tile) => tile.id === active.pos)?.name ?? ''}`
            }}
          </p>

          <div class="relative z-10 mt-3 flex gap-5" aria-label="Kết quả xúc xắc">
            <div
              v-for="(value, dieIndex) in dice"
              :key="dieIndex"
              :aria-label="`Xúc xắc ${value} điểm`"
              class="grid h-16 w-16 grid-cols-3 gap-1.5 rounded-2xl border border-white bg-[#fffdf7] p-3 shadow-[2px_6px_0_#d9cbb5,3px_12px_18px_#64776225]"
              :class="phase === 'rolling' && sound ? 'motion-safe:animate-bounce' : dieIndex === 0 ? '-rotate-6' : 'rotate-12'"
            >
              <span
                v-for="position in 9"
                :key="position"
                class="rounded-full"
                :class="{ 'bg-[#324f48]': dotPositions[value].includes(position - 1) }"
              ></span>
            </div>
          </div>

          <div class="pointer-events-none absolute bottom-0 right-0 z-0 h-[24%] w-[40%] opacity-25">
            <Landscape :sun="false" />
          </div>
        </div>

        <BoardTile
          v-for="tile in tiles"
          :key="tile.id"
          :tile="tile"
          :selected="selected === tile.id"
          :players-here="playersAtTile.get(tile.id) || []"
          :players="players"
          :owners="owners"
          :colors="colors"
          @select="emit('select', $event)"
          @preview="emit('preview', $event)"
          @close-preview="emit('close-preview')"
        />
      </div>
    </div>

    <div class="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-stone-600">
      <span class="flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-sm bg-[#cf6b5c]"></span>Miền Bắc</span>
      <span class="flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-sm bg-[#ddb451]"></span>Miền Trung</span>
      <span class="flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-sm bg-[#69a88c]"></span>Miền Nam</span>
      <span class="h-3 border-l border-stone-300"></span>
      <span class="flex items-center gap-1.5">
        <GameIcon name="home" class="h-3.5 w-3.5" />
        Nhấn vào ô để xem chi tiết
      </span>
    </div>
  </section>
</template>
