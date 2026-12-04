<script setup>
import BoardTile from './BoardTile.vue'

const props = defineProps({
  tiles: { type: Array, required: true },
  selectedTileId: { type: Number, default: null },
  players: { type: Array, default: () => [] },
  dice: { type: Array, default: () => [null, null] },
  hasRolled: { type: Boolean, default: false },
  currentPlayerName: { type: String, default: 'Minh Anh' },
})

defineEmits(['select-tile', 'roll-dice', 'move-player'])

function getPlayersOnTile(index) {
  return props.players.filter((p) => p.position === index)
}
</script>

<template>
  <section class="game-board" aria-label="Bàn cờ Việt Nam">
    <div class="board-frame">
      <div class="board">
        <div class="board-center">
          <svg class="vietnam-map" viewBox="0 0 220 360" aria-hidden="true">
            <path d="M95 17 130 27l-9 22 18 18-15 24 11 19-17 20 17 21-18 25 13 23-19 22 7 25-18 21 5 27-23 27 9 23-20 24 5 24-19 22 7 25-17 22 12 20-8 22 19 13 18-18 5-30 20-21-4-24 19-22-5-27 21-23-8-24 19-24-9-24 17-22-12-24 18-22-17-24 15-22-19-24 8-24-21-19 11-22-26-17 4-20-26-8Z" />
          </svg>

          <div class="center-content">
            <p class="eyebrow">Một vòng Việt Nam</p>
            <h2>Đi để khám phá.<br /><span>Đầu tư để vươn xa.</span></h2>

            <div class="turn-pill">
              Lượt của <strong>{{ currentPlayerName }}</strong>
            </div>

            <div class="dice-row" :aria-label="hasRolled ? `Kết quả ${dice[0]} và ${dice[1]}` : 'Chưa tung xúc xắc'">
              <span class="die" :class="{ 'die--empty': !hasRolled }">{{ hasRolled ? dice[0] : '?' }}</span>
              <span class="die" :class="{ 'die--empty': !hasRolled }">{{ hasRolled ? dice[1] : '?' }}</span>
            </div>

            <p v-if="hasRolled" class="roll-result">
              Kết quả: <strong>{{ dice[0] }} + {{ dice[1] }} = {{ dice[0] + dice[1] }}</strong>
            </p>

            <button v-if="!hasRolled" type="button" class="action-cta" @click="$emit('roll-dice')">
              Tung xúc xắc →
            </button>
            <button v-else type="button" class="action-cta action-cta--move" @click="$emit('move-player')">
              Di chuyển {{ dice[0] + dice[1] }} bước →
            </button>
          </div>

          <div class="region-legend">
            <span><i class="dot dot--north"></i>Miền Bắc</span>
            <span><i class="dot dot--central"></i>Miền Trung</span>
            <span><i class="dot dot--south"></i>Miền Nam</span>
          </div>
        </div>

        <BoardTile
          v-for="(tile, index) in tiles"
          :key="tile.id"
          :tile="tile"
          :selected="tile.id === selectedTileId"
          :players-here="getPlayersOnTile(index)"
          :active-player-name="currentPlayerName"
          :style="{ gridRow: tile.row, gridColumn: tile.column }"
          @select="$emit('select-tile', tile.id)"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.game-board {
  display: flex;
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
}

.board-frame {
  display: flex;
  flex: 1 1 0;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  padding: 10px;
  border: 1px solid #cfd8c6;
  border-radius: 22px;
  background: #dfe6d5;
  box-shadow: 0 12px 32px rgb(38 58 42 / 10%);
}

.board {
  display: grid;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  grid-template-columns: repeat(14, minmax(0, 1fr));
  grid-template-rows: repeat(8, minmax(0, 1fr));
  gap: 5px;
}

.board-center {
  position: relative;
  grid-row: 2 / 8;
  grid-column: 2 / 14;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 16px;
  border: 1px solid #d1ddc9;
  border-radius: 16px;
  background: linear-gradient(145deg, #fffdf7 0%, #f7f4e8 55%, #ecf2e3 100%);
}

.vietnam-map {
  position: absolute;
  left: 6%;
  top: 8%;
  height: 84%;
  fill: #d8e3ca;
  opacity: 0.65;
  pointer-events: none;
}

.center-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.eyebrow {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #6b7b6e;
}

.center-content h2 {
  margin: 0;
  font-size: clamp(1.25rem, 2.2vw, 2rem);
  font-weight: 800;
  line-height: 1.2;
  color: #274c3d;
}

.center-content h2 span {
  color: #c95442;
}

.turn-pill {
  padding: 5px 14px;
  border-radius: 999px;
  background: rgb(255 253 247 / 92%);
  border: 1px solid #e2e4d5;
  font-size: 0.85rem;
  color: #35473c;
}

.dice-row {
  display: flex;
  gap: 12px;
}

.die {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: #fffdf7;
  border: 1px solid #d9cbb5;
  box-shadow: 0 4px 0 #d9cbb5, 0 8px 16px rgb(60 75 58 / 12%);
  font-size: 1.25rem;
  font-weight: 800;
  color: #274c3d;
}

.die--empty {
  color: #8c998d;
  background: #f4f6ee;
}

.roll-result {
  margin: 0;
  font-size: 0.85rem;
  color: #34745d;
}

.action-cta {
  min-height: 42px;
  padding: 8px 22px;
  border: none;
  border-radius: 12px;
  background: #34745d;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 14px rgb(52 116 93 / 22%);
}

.action-cta--move {
  background: #c95442;
  box-shadow: 0 6px 14px rgb(201 84 66 / 22%);
}

.region-legend {
  position: absolute;
  bottom: 10px;
  right: 14px;
  z-index: 2;
  display: flex;
  gap: 12px;
  font-size: 0.72rem;
  font-weight: 600;
  color: #5b6d60;
}

.region-legend span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.dot--north { background: #c95442; }
.dot--central { background: #d29a4d; }
.dot--south { background: #34745d; }

@media (max-width: 899px) {
  .board-frame {
    overflow-x: auto;
  }

  .board {
    min-width: 760px;
    height: 480px;
  }
}
</style>
