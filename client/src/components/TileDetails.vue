<script setup>
import { computed } from 'vue'

const props = defineProps({
  tile: { type: Object, default: null },
})

defineEmits(['buy', 'auction'])

const rentRows = computed(() =>
  Array.isArray(props.tile?.rentLevels)
    ? props.tile.rentLevels.map((amount, index) => ({
        label: index === 0 ? 'Đất trống' : `Cấp ${index}`,
        amount,
      }))
    : [],
)

function formatMoney(value) {
  return `${new Intl.NumberFormat('vi-VN').format(value)} ₫`
}
</script>

<template>
  <aside class="tile-details" aria-label="Chi tiết ô đang chọn">
    <template v-if="tile">
      <div
        class="art-banner"
        :style="tile.artGradient ? { background: tile.artGradient } : {}"
      >
        <span class="art-title">{{ tile.artIcon || '📍' }} {{ tile.fullName || tile.name }}</span>
        <span v-if="tile.region" class="art-region">{{ tile.region }}</span>
      </div>

      <div class="details-body">
        <p class="desc">
          {{ tile.description || 'Một điểm dừng đặc biệt trên hành trình khám phá Việt Nam.' }}
        </p>

        <div v-if="tile.landmark || tile.specialty" class="facts-grid">
          <div v-if="tile.landmark">
            <span>Địa danh</span>
            <strong>{{ tile.landmark }}</strong>
          </div>
          <div v-if="tile.specialty">
            <span>Đặc sản</span>
            <strong>{{ tile.specialty }}</strong>
          </div>
        </div>

        <div v-if="tile.effect" class="effect-box">
          <span>Hiệu ứng riêng</span>
          <p>{{ tile.effect }}</p>
        </div>

        <dl v-if="tile.price" class="price-row">
          <div>
            <dt>Giá mua</dt>
            <dd>{{ formatMoney(tile.price) }}</dd>
          </div>
          <div>
            <dt>Chủ sở hữu</dt>
            <dd>{{ tile.owner || 'Chưa có chủ' }}</dd>
          </div>
        </dl>

        <table v-if="rentRows.length" class="rent-table">
          <tbody>
            <tr v-for="rent in rentRows" :key="rent.label">
              <th>{{ rent.label }}</th>
              <td>{{ formatMoney(rent.amount) }}</td>
            </tr>
          </tbody>
        </table>

        <div v-if="tile.price && !tile.owner" class="tile-actions">
          <button type="button" class="btn-buy" @click="$emit('buy')">Mua</button>
          <button type="button" class="btn-auction" @click="$emit('auction')">Đấu giá</button>
        </div>
      </div>
    </template>
    <p v-else class="empty-msg">Chọn một ô trên bàn cờ để xem chi tiết.</p>
  </aside>
</template>

<style scoped>
.tile-details {
  overflow: hidden;
  border: 1px solid #e2e4d5;
  border-radius: 16px;
  background: #fffefa;
  box-shadow: 0 6px 18px rgb(46 57 42 / 5%);
}

.art-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  background: linear-gradient(135deg, #34745d, #628975);
  color: #fff;
}

.art-title {
  font-size: 0.98rem;
  font-weight: 800;
}

.art-region {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgb(255 255 255 / 22%);
  font-size: 0.72rem;
  font-weight: 700;
}

.details-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
}

.desc {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.4;
  color: #4a5c4e;
}

.facts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  background: #f5f7f0;
}

.facts-grid span {
  display: block;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #6b7b6e;
}

.facts-grid strong {
  font-size: 0.8rem;
  color: #213529;
}

.effect-box {
  padding: 8px 10px;
  border-left: 3px solid #d29a4d;
  border-radius: 6px;
  background: #fdf8ee;
}

.effect-box span {
  display: block;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #9a6d28;
}

.effect-box p {
  margin: 2px 0 0;
  font-size: 0.78rem;
  color: #5a4623;
}

.price-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 0;
  font-size: 0.8rem;
}

.price-row dt {
  font-size: 0.7rem;
  color: #6b7b6e;
}

.price-row dd {
  margin: 2px 0 0;
  font-weight: 700;
  color: #213529;
}

.rent-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.76rem;
}

.rent-table th {
  text-align: left;
  font-weight: 500;
  color: #5b6d60;
  padding: 3px 0;
}

.rent-table td {
  text-align: right;
  font-weight: 700;
  color: #213529;
  padding: 3px 0;
}

.tile-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 2px;
}

.btn-buy,
.btn-auction {
  min-height: 38px;
  border-radius: 10px;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid #d5dfd0;
}

.btn-buy {
  background: #34745d;
  border-color: #34745d;
  color: #fff;
}

.btn-auction {
  background: #f4f7f0;
  color: #2f493b;
}

.empty-msg {
  padding: 18px;
  margin: 0;
  font-size: 0.85rem;
  color: #6b7b6e;
}
</style>
