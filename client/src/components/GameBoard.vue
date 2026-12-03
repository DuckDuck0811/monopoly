<script setup>
import BoardTile from './BoardTile.vue'

defineProps({
  tiles: {
    type: Array,
    required: true,
  },
  selectedTileId: {
    type: Number,
    default: null,
  },
})

defineEmits(['select-tile', 'start-game'])
</script>

<template>
  <section class="board-column" aria-label="Bàn cờ">
    <p class="scroll-hint">Trên màn hình nhỏ, vuốt ngang để xem toàn bộ bàn cờ.</p>
    <div class="board-scroll">
      <div class="board-grid">
        <div class="board-center">
          <div class="journey-copy">
            <p class="trip-label"><span aria-hidden="true">⌖</span> Chuyến đi của bạn</p>
            <p class="trip-eyebrow">Một vòng Việt Nam</p>
            <h2>Đi để khám phá.<br /><span>Đầu tư để vươn xa.</span></h2>
            <p class="turn-label">Lượt của <strong>Minh Anh</strong></p>
            <div class="dice-pair" aria-label="Xúc xắc mẫu: 3 và 5">
              <span class="die">3</span>
              <span class="die">5</span>
            </div>
            <p class="roll-hint">Tung xúc xắc để bắt đầu chuyến đi!</p>
            <button class="start-button" type="button" @click="$emit('start-game')">
              Xuất phát
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10h11m-4-4 4 4-4 4" />
              </svg>
            </button>
          </div>

          <svg class="vietnam-art" viewBox="0 0 220 360" role="img" aria-label="Minh họa dáng đất Việt Nam">
            <path d="M95 17 130 27l-9 22 18 18-15 24 11 19-17 20 17 21-18 25 13 23-19 22 7 25-18 21 5 27-23 27 9 23-20 24 5 24-19 22 7 25-17 22 12 20-8 22 19 13 18-18 5-30 20-21-4-24 19-22-5-27 21-23-8-24 19-24-9-24 17-22-12-24 18-22-17-24 15-22-19-24 8-24-21-19 11-22-26-17 4-20-26-8Z" />
            <path class="vietnam-water" d="M142 100c26 14 43 12 59 6m-68 76c28 11 46 9 65 0m-76 91c26 9 42 5 59-7" />
            <circle cx="132" cy="74" r="5" />
            <circle cx="112" cy="201" r="5" />
            <circle cx="89" cy="309" r="5" />
          </svg>
          <p class="board-count">{{ tiles.length }} điểm đến · chọn một ô để xem chi tiết</p>
        </div>

        <BoardTile
          v-for="tile in tiles"
          :key="tile.id"
          :tile="tile"
          :selected="tile.id === selectedTileId"
          :current-player="tile.id === 0"
          :style="{ gridRow: tile.row, gridColumn: tile.column }"
          @select="$emit('select-tile', tile.id)"
        />
      </div>
    </div>

    <div class="region-legend" aria-label="Chú giải vùng miền">
      <span><i class="region-dot region-dot--north"></i>Miền Bắc</span>
      <span><i class="region-dot region-dot--central"></i>Miền Trung</span>
      <span><i class="region-dot region-dot--south"></i>Miền Nam</span>
      <span class="legend-hint">Chọn ô để xem thông tin địa điểm</span>
    </div>
  </section>
</template>

<style scoped>
.board-column {
  min-width: 0;
}

.scroll-hint {
  display: none;
  margin: 0 0 8px;
  color: #788378;
  font-size: 0.75rem;
}

.board-scroll {
  overflow-x: auto;
  padding: 2px 2px 12px;
  scrollbar-color: #b6c8b7 transparent;
  scrollbar-width: thin;
}

.board-grid {
  position: relative;
  display: grid;
  width: min(100%, 900px);
  min-width: 720px;
  aspect-ratio: 1;
  grid-template: repeat(11, minmax(0, 1fr)) / repeat(11, minmax(0, 1fr));
  gap: 5px;
  margin: 0 auto;
  padding: 10px;
  border: 1px solid #d5dfd0;
  border-radius: 22px;
  background: #e8eee1;
  box-shadow: 0 16px 40px rgb(42 68 48 / 9%);
}

.board-center {
  position: relative;
  display: flex;
  grid-area: 2 / 2 / 11 / 11;
  overflow: hidden;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: clamp(18px, 4vw, 48px);
  border: 1px solid #e1e6d7;
  border-radius: 18px;
  background:
    radial-gradient(ellipse at 87% 45%, rgb(204 220 183 / 60%), transparent 34%),
    linear-gradient(135deg, #f8f6ec, #edf2e4);
}

.journey-copy {
  position: relative;
  z-index: 1;
  max-width: 390px;
}

.trip-label,
.trip-eyebrow,
.turn-label,
.roll-hint,
.board-count {
  margin: 0;
}

.trip-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 20px;
  color: #647568;
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.trip-label span {
  color: #63866d;
  font-size: 1.2rem;
}

.trip-eyebrow {
  margin-bottom: 8px;
  color: #b2604e;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.journey-copy h2 {
  margin: 0;
  color: #274c3d;
  font-family: Georgia, serif;
  font-size: clamp(1.45rem, 3vw, 2.45rem);
  line-height: 1.16;
}

.journey-copy h2 span {
  color: #b75d4c;
}

.turn-label {
  margin-top: 20px;
  color: #627268;
  font-size: 0.88rem;
}

.turn-label strong {
  color: #2e624b;
}

.dice-pair {
  display: flex;
  gap: 8px;
  margin-top: 11px;
}

.die {
  display: grid;
  width: 36px;
  aspect-ratio: 1;
  place-items: center;
  border: 1px solid #d6ddd0;
  border-radius: 9px;
  background: #fffefa;
  box-shadow: 0 3px 7px rgb(33 52 38 / 8%);
  color: #365845;
  font-size: 1rem;
  font-weight: 700;
}

.roll-hint {
  margin-top: 8px;
  color: #758176;
  font-size: 0.8rem;
}

.start-button {
  display: inline-flex;
  min-height: 46px;
  align-items: center;
  gap: 12px;
  margin-top: 18px;
  padding: 0 18px;
  border: 0;
  border-radius: 12px;
  background: #b95042;
  box-shadow: 0 6px 14px rgb(185 80 66 / 18%);
  color: #fff;
  cursor: pointer;
  font-weight: 700;
  transition: background-color 140ms ease, transform 140ms ease;
}

.start-button:hover {
  transform: translateY(-1px);
  background: #a94337;
}

.start-button:focus-visible {
  outline: 3px solid #e4a957;
  outline-offset: 3px;
}

.start-button svg {
  width: 18px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.8;
}

.vietnam-art {
  position: absolute;
  top: 50%;
  right: 7%;
  width: min(28%, 190px);
  height: 74%;
  transform: translateY(-50%) rotate(4deg);
  fill: #d7e3c9;
  opacity: 0.78;
}

.vietnam-art .vietnam-water {
  fill: none;
  stroke: #f7f4e9;
  stroke-linecap: round;
  stroke-width: 3;
}

.vietnam-art circle {
  fill: #b07a4d;
  stroke: #f7f4e9;
  stroke-width: 3;
}

.board-count {
  position: absolute;
  right: 20px;
  bottom: 14px;
  color: #819082;
  font-size: 0.68rem;
}

.region-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 22px;
  padding: 14px 6px 0;
  color: #657369;
  font-size: 0.78rem;
}

.region-legend span:not(.legend-hint) {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.region-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.region-dot--north {
  background: #608873;
}

.region-dot--central {
  background: #d29a4d;
}

.region-dot--south {
  background: #ca6f5c;
}

.legend-hint {
  margin-left: auto;
  color: #879187;
}

@media (max-width: 700px) {
  .scroll-hint {
    display: block;
  }

  .board-grid {
    margin-left: 0;
  }

  .board-center {
    padding: 20px;
  }

  .vietnam-art {
    right: 3%;
    opacity: 0.45;
  }

  .legend-hint {
    width: 100%;
    margin-left: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .start-button {
    transition: none;
  }
}
</style>
