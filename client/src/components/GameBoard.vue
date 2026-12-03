<script setup>
import BoardTile from './BoardTile.vue'
import GameIcon from './GameIcon.vue'
import Landscape from './Landscape.vue'

defineProps({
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
  buildings: {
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
    <div class="mb-4 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="h-2 w-2 rounded-full bg-[#54846a]"></span>
        <h2 class="text-sm font-semibold">Hành trình khám phá Việt Nam</h2>
      </div>
      <span class="hidden text-xs text-stone-600 xl:block">40 điểm đến · Vạn cơ hội</span>
    </div>

    <div class="overflow-x-auto rounded-[24px] border border-[#dce1d1] bg-[#e5ebdc] p-2 shadow-[0_8px_30px_#3d513714] xl:p-2.5">
      <div class="relative grid aspect-square min-w-[660px] grid-cols-11 grid-rows-11 gap-[3px]">
        <div
          style="grid-row: 2 / 11; grid-column: 2 / 11"
          class="relative flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#d1ddc9] bg-[#eef2e2]"
        >
          <svg viewBox="0 0 400 500" aria-hidden="true" class="absolute right-[12%] top-[4%] h-[80%] w-[55%] text-[#d7e2c9]">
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

          <div class="relative z-10 mt-8 text-center">
            <p class="text-xs font-semibold tracking-[.25em] text-[#78815c]">MỘT VÒNG VIỆT NAM</p>
            <h2 class="mt-2 text-[clamp(25px,2.9vw,43px)] font-extrabold leading-tight tracking-tight text-[#345f4e]">
              Đi để khám phá.<br />
              <span class="text-[#bb6342]">Đầu tư để vươn xa.</span>
            </h2>
            <div class="mx-auto mt-4 h-px w-16 bg-[#c9d3b9]"></div>
          </div>

          <div class="relative z-10 mt-5 rounded-full border border-white bg-[#fffdf4]/90 px-4 py-2 text-sm font-medium">
            Lượt của
            <span :style="{ color: colors[turn] }" class="font-bold">{{ active.name }}</span>
            <span class="ml-1 inline-block h-2 w-2 rounded-full bg-[#bd7250]"></span>
          </div>

          <div class="relative z-10 mt-5 flex gap-5" aria-label="Kết quả xúc xắc">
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

          <p aria-live="polite" class="relative z-10 mt-5 text-xs text-[#596b52]">
            {{
              phase === 'rolling'
                ? 'Đang vi vu đến điểm dừng mới…'
                : phase === 'done'
                  ? `Bạn đã tới ${active.pos >= 0 ? tiles.find((tile) => tile.id === active.pos)?.name : ''}`
                  : turn === 0
                    ? 'Tung xúc xắc để bắt đầu chuyến đi!'
                    : `Chờ ${active.name} · Bấm tung để chơi hộ`
            }}
          </p>

          <div class="pointer-events-none absolute inset-x-0 bottom-0 h-[35%]">
            <Landscape />
          </div>
          <span class="absolute bottom-3 right-4 text-xs font-medium tracking-[.15em] text-[#2a5d4b]">
            VIỆT NAM, MÌNH ĐI NHÉ!
          </span>
        </div>

        <BoardTile
          v-for="tile in tiles"
          :key="tile.id"
          :tile="tile"
          :players="players"
          :owners="owners"
          :buildings="buildings"
          :colors="colors"
          @select="emit('select', $event)"
          @preview="emit('preview', $event)"
          @close-preview="emit('close-preview')"
        />
      </div>
    </div>

    <div class="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-stone-600">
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
