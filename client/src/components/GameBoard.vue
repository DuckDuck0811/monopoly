<script setup>
import { onMounted, ref } from 'vue'

const boardTiles = ref([])
const loading = ref(true)
const errorMessage = ref('')

async function loadBoard() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch('/api/board/tiles')

    if (!response.ok) {
      throw new Error(`Board request failed with status ${response.status}`)
    }

    boardTiles.value = await response.json()
  } catch (error) {
    console.error('Failed to load board tiles:', error)
    errorMessage.value = 'Không tải được bàn cờ. Kiểm tra backend và PostgreSQL rồi thử lại.'
  } finally {
    loading.value = false
  }
}

onMounted(loadBoard)
</script>

<template>
  <section class="board" aria-label="Bàn cờ Vòng quanh Việt Nam">
    <div class="board-center">
      <p class="center-kicker">HÀNH TRÌNH KHÁM PHÁ</p>
      <h2>Việt Nam</h2>
      <p class="center-copy">Đi qua các địa danh, đầu tư và xây dựng thành phố của bạn.</p>
      <p v-if="loading" class="board-state" role="status">Đang tải bàn cờ...</p>
      <div v-else-if="errorMessage" class="board-state board-state--error" role="alert">
        <p>{{ errorMessage }}</p>
        <button type="button" class="retry-button" @click="loadBoard">Thử lại</button>
      </div>
      <div class="legend" aria-label="Chú giải bàn cờ">
        <span><i class="legend-city"></i>Địa danh</span>
        <span><i class="legend-event"></i>Ô sự kiện</span>
      </div>
    </div>

    <article
      v-for="tile in boardTiles"
      :key="tile.id"
      class="board-tile"
      :class="`board-tile--${tile.kind}`"
      :style="{ gridRow: tile.row, gridColumn: tile.column }"
    >
      <span class="tile-kind">{{ tile.kind === 'city' ? 'ĐỊA DANH' : tile.kind.toUpperCase() }}</span>
      <strong>{{ tile.name }}</strong>
    </article>
  </section>
</template>

<style scoped>
.board {
  display: grid;
  width: min(100%, 900px);
  aspect-ratio: 1;
  grid-template: repeat(6, minmax(0, 1fr)) / repeat(6, minmax(0, 1fr));
  gap: 8px;
  margin: 0 auto;
  padding: 12px;
  border: 1px solid #c9d5c9;
  border-radius: 24px;
  background: #dce8dc;
  box-shadow: 0 18px 50px rgb(34 62 45 / 10%);
}

.board-center {
  display: flex;
  grid-area: 2 / 2 / 6 / 6;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  border: 1px solid #e4e9dc;
  border-radius: 18px;
  background: #f8f8f1;
  text-align: center;
}

.center-kicker {
  margin: 0 0 10px;
  color: #668174;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.13em;
}

.board-center h2 {
  margin: 0;
  color: #24543a;
  font-family: Georgia, serif;
  font-size: clamp(1.5rem, 4vw, 3rem);
}

.center-copy {
  max-width: 290px;
  margin: 12px 0 20px;
  color: #627269;
  font-size: 0.9rem;
  line-height: 1.5;
}

.board-state {
  margin: 0 0 16px;
  color: #56665c;
  font-size: 0.875rem;
  line-height: 1.45;
}

.board-state--error p {
  margin: 0 0 8px;
}

.retry-button {
  min-height: 44px;
  padding: 8px 14px;
  border: 1px solid #315d43;
  border-radius: 8px;
  background: #315d43;
  color: #fff;
  cursor: pointer;
}

.retry-button:hover {
  background: #244a34;
}

.retry-button:focus-visible {
  outline: 3px solid #e2a84f;
  outline-offset: 3px;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px 20px;
  color: #56665c;
  font-size: 0.75rem;
}

.legend span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.legend i {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.legend-city {
  background: #659b78;
}

.legend-event {
  background: #e2a84f;
}

.board-tile {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 6px;
  border: 1px solid #dfe5dc;
  border-radius: 12px;
  background: #fffefa;
  text-align: center;
}

.board-tile strong {
  color: #2c4035;
  font-size: clamp(0.65rem, 1.3vw, 0.95rem);
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.tile-kind {
  color: #78877c;
  font-size: clamp(0.48rem, 0.9vw, 0.65rem);
  font-weight: 700;
  letter-spacing: 0.06em;
}

.board-tile--city {
  border-top: 6px solid #659b78;
}

.board-tile--start,
.board-tile--corner {
  background: #e8f0df;
}

.board-tile--chance,
.board-tile--event {
  background: #fff2d8;
}

.board-tile--tax,
.board-tile--station {
  background: #e8eef4;
}

@media (max-width: 560px) {
  .board {
    gap: 4px;
    padding: 6px;
    border-radius: 16px;
  }

  .board-center {
    padding: 8px;
    border-radius: 12px;
  }

  .center-copy {
    margin: 8px 0 12px;
    font-size: 0.7rem;
  }

  .legend {
    gap: 8px;
    font-size: 0.65rem;
  }

  .board-tile {
    gap: 4px;
    padding: 3px;
    border-radius: 8px;
  }
}
</style>
