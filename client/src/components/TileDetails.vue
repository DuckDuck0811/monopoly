<script setup>
import { computed } from 'vue'

const props = defineProps({
  tile: {
    type: Object,
    default: null,
  },
})

const rentRows = computed(() =>
  Array.isArray(props.tile?.rentLevels)
    ? props.tile.rentLevels.map((amount, index) => ({
        label: index === 0 ? 'Đất trống (hiện tại)' : `Cấp ${index}`,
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
    <div class="details-heading">
      <div>
        <p>Khám phá điểm đến</p>
        <span>{{ tile?.region || 'Thông tin bàn cờ' }}</span>
      </div>
      <span class="details-pin" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
          <circle cx="12" cy="10" r="2.2" />
        </svg>
      </span>
    </div>

    <template v-if="tile">
      <div class="destination-art" :class="`art--${tile.kind}`" aria-hidden="true">
        <span>{{ tile.shortName || tile.name }}</span>
        <i></i>
        <b></b>
      </div>

      <div class="destination-title">
        <p class="destination-region">{{ tile.region || 'Một điểm dừng trên hành trình' }} · {{ tile.subtitle || tile.kind }}</p>
        <h2>{{ tile.name }}</h2>
        <p class="destination-description">
          {{
            tile.description ||
            (tile.kind === 'city'
              ? `Khám phá ${tile.name} và những nét đặc trưng của vùng đất này.`
              : 'Một điểm dừng đặc biệt trên hành trình khám phá Việt Nam.')
          }}
        </p>
      </div>

      <div v-if="tile.landmark || tile.specialty" class="detail-facts">
        <div v-if="tile.landmark">
          <span>Địa danh nổi bật</span>
          <strong>{{ tile.landmark }}</strong>
        </div>
        <div v-if="tile.specialty">
          <span>Đặc sản</span>
          <strong>{{ tile.specialty }}</strong>
        </div>
      </div>

      <div v-if="tile.effect" class="effect-note">
        <span>Hiệu ứng riêng</span>
        <p>{{ tile.effect }}</p>
        <small>Luật đề xuất · chưa áp dụng tính tiền</small>
      </div>

      <dl class="property-facts">
        <div v-if="tile.price">
          <dt>Giá mua</dt>
          <dd>{{ formatMoney(tile.price) }}</dd>
        </div>
        <div>
          <dt>Chủ sở hữu</dt>
          <dd>{{ tile.owner || 'Chưa có chủ' }}</dd>
        </div>
      </dl>

      <table v-if="rentRows.length" class="rent-table">
        <caption>Tiền thuê theo cấp công trình</caption>
        <tbody>
          <tr v-for="rent in rentRows" :key="rent.label">
            <th scope="row">{{ rent.label }}</th>
            <td>{{ formatMoney(rent.amount) }}</td>
          </tr>
        </tbody>
      </table>
    </template>
    <p v-else class="empty-details">Chọn một ô trên bàn cờ để xem thông tin.</p>
  </aside>
</template>

<style scoped>
.tile-details {
  align-self: start;
  overflow: hidden;
  border: 1px solid #e6e1d3;
  border-radius: 18px;
  background: #fffefa;
  box-shadow: 0 10px 28px rgb(46 57 42 / 7%);
}

.details-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px 14px;
}

.details-heading p,
.details-heading span {
  margin: 0;
}

.details-heading p {
  color: #9c6c51;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.details-heading div > span {
  display: block;
  margin-top: 5px;
  color: #718075;
  font-size: 0.78rem;
}

.details-pin {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 50%;
  background: #eff3e8;
}

.details-pin svg {
  width: 18px;
  fill: none;
  stroke: #578066;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.7;
}

.destination-art {
  position: relative;
  display: flex;
  min-height: 148px;
  overflow: hidden;
  align-items: flex-end;
  padding: 18px;
  background: linear-gradient(145deg, #c8d8c0, #e8d8ac 58%, #b8cdbb);
  color: #fff;
}

.destination-art::before,
.destination-art::after,
.destination-art i,
.destination-art b {
  position: absolute;
  display: block;
  content: '';
}

.destination-art::before {
  right: -25px;
  bottom: -60px;
  width: 230px;
  height: 160px;
  transform: rotate(-15deg);
  border-radius: 50% 50% 0 0;
  background: rgb(71 111 83 / 55%);
}

.destination-art::after {
  right: 80px;
  bottom: -70px;
  width: 210px;
  height: 145px;
  transform: rotate(12deg);
  border-radius: 50% 50% 0 0;
  background: rgb(105 139 96 / 62%);
}

.destination-art i {
  right: 40%;
  bottom: 0;
  width: 2px;
  height: 100%;
  transform: rotate(12deg);
  background: rgb(255 255 255 / 28%);
}

.destination-art b {
  right: 26%;
  bottom: 25px;
  z-index: 1;
  width: 25px;
  height: 42px;
  border-radius: 15px 15px 2px 2px;
  background: #b95042;
  box-shadow: 0 0 0 6px rgb(255 255 255 / 22%);
}

.destination-art > span {
  position: relative;
  z-index: 2;
  font-family: Georgia, serif;
  font-size: 1.25rem;
  font-weight: 700;
  text-shadow: 0 2px 8px rgb(25 40 29 / 45%);
}

.art--transport {
  background: linear-gradient(145deg, #c3d3df, #e6e4d7 55%, #a9c5c8);
}

.art--chance,
.art--event,
.art--challenge,
.art--festival {
  background: linear-gradient(145deg, #efd9a8, #e5b675 55%, #c88965);
}

.destination-title {
  padding: 18px 20px;
}

.destination-region {
  margin: 0 0 6px;
  color: #9a6d54;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.destination-title h2 {
  margin: 0 0 8px;
  color: #294d3d;
  font-family: Georgia, serif;
  font-size: 1.8rem;
}

.destination-description {
  margin: 0;
  color: #667269;
  font-size: 0.88rem;
  line-height: 1.55;
}

.detail-facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 0 20px 16px;
}

.detail-facts div {
  padding: 11px;
  border: 1px solid #e7e9dc;
  border-radius: 10px;
  background: #f7f7ef;
}

.detail-facts span,
.detail-facts strong {
  display: block;
}

.detail-facts span {
  margin-bottom: 4px;
  color: #7b867d;
  font-size: 0.69rem;
}

.detail-facts strong {
  color: #3c5747;
  font-size: 0.8rem;
}

.effect-note {
  margin: 0 20px 16px;
  padding: 12px;
  border-left: 3px solid #d39a4e;
  border-radius: 0 9px 9px 0;
  background: #fff7e7;
}

.effect-note span {
  color: #9c7141;
  font-size: 0.72rem;
  font-weight: 700;
}

.effect-note p {
  margin: 5px 0;
  color: #59665c;
  font-size: 0.83rem;
}

.effect-note small {
  color: #899187;
  font-size: 0.68rem;
}

.property-facts {
  margin: 0;
  padding: 0 20px 16px;
}

.property-facts div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 0;
  border-top: 1px solid #ecebe3;
  font-size: 0.82rem;
}

.property-facts dt {
  color: #748075;
}

.property-facts dd {
  margin: 0;
  color: #354d3d;
  font-weight: 700;
  text-align: right;
}

.rent-table {
  width: calc(100% - 40px);
  margin: 0 20px 20px;
  border-collapse: collapse;
  font-size: 0.75rem;
}

.rent-table caption {
  padding: 0 0 8px;
  color: #40574a;
  font-size: 0.78rem;
  font-weight: 700;
  text-align: left;
}

.rent-table th,
.rent-table td {
  padding: 8px 0;
  border-top: 1px solid #ecebe3;
}

.rent-table th {
  color: #778277;
  font-weight: 500;
  text-align: left;
}

.rent-table td {
  color: #435d4b;
  font-weight: 700;
  text-align: right;
}

.empty-details {
  padding: 20px;
  color: #718075;
  font-size: 0.9rem;
}
</style>
