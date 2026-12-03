<script setup>
import CityArtwork from './CityArtwork.vue'

defineProps({
  city: {
    type: Object,
    required: true,
  },
  owner: {
    type: String,
    required: true,
  },
  level: {
    type: Number,
    default: 0,
  },
})

const rentRows = ['Đất trống', 'Cấp 1', 'Cấp 2', 'Cấp 3']

function formatMoney(value) {
  return `${new Intl.NumberFormat('vi-VN').format(value)} ₫`
}
</script>

<template>
  <div class="space-y-3">
    <div class="overflow-hidden rounded-xl">
      <CityArtwork :city="city" illustrated />
    </div>

    <div>
      <p class="text-xs font-semibold tracking-wide text-[#8c4b32]">
        MIỀN {{ city.region.toLocaleUpperCase('vi-VN') }} · {{ city.tagline }}
      </p>
      <h3 class="mt-1 text-lg font-extrabold">{{ city.name }}</h3>
      <p class="mt-2 text-sm leading-relaxed text-stone-600">{{ city.description }}</p>
    </div>

    <div class="grid grid-cols-2 gap-3 text-sm">
      <div>
        <p class="text-stone-600">Địa danh nổi bật</p>
        <p class="mt-1 font-semibold">{{ city.landmark }}</p>
      </div>
      <div>
        <p class="text-stone-600">Đặc sản</p>
        <p class="mt-1 font-semibold">{{ city.specialty }}</p>
      </div>
    </div>

    <div class="rounded-xl border border-[#e8d9b6] bg-[#faf1db] p-3">
      <p class="text-sm font-bold">Hiệu ứng riêng</p>
      <p class="mt-1 text-sm">{{ city.effect }}</p>
      <p class="mt-1 text-xs text-stone-600">Luật đề xuất · chưa áp dụng tính tiền</p>
    </div>

    <div class="flex justify-between gap-3 text-sm">
      <span class="text-stone-600">Giá mua</span>
      <b>{{ formatMoney(city.price) }}</b>
    </div>
    <div class="flex justify-between gap-3 text-sm">
      <span class="text-stone-600">Chủ sở hữu</span>
      <b>{{ owner }}</b>
    </div>

    <div class="overflow-hidden rounded-lg border border-[#dce2d4]">
      <table class="w-full text-left text-sm">
        <caption class="bg-[#edf1e5] px-3 py-2 text-left font-semibold">
          Tiền thuê theo cấp công trình
        </caption>
        <tbody>
          <tr
            v-for="(label, index) in rentRows"
            :key="label"
            :class="index === level ? 'bg-[#edf3e7] font-semibold' : ''"
          >
            <th class="px-3 py-1.5 font-medium" scope="row">
              {{ label }}<span v-if="index === level" class="ml-2 text-xs">(hiện tại)</span>
            </th>
            <td class="px-3 py-1.5 text-right">{{ formatMoney(city.price * 0.15 * (index + 1)) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
