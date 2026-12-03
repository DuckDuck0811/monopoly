<script setup>
defineProps({
  name: {
    type: String,
    required: true,
  },
})

const paths = {
  flag: 'M5 21V3m0 1c5-5 9 5 15 0v11c-6 5-10-5-15 0',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  home: 'm3 11 9-8 9 8M5 10v11h14V10M10 21v-7h4v7M8 5V2',
  train: 'M6 17 3 22m15-5 3 5M6 3h12v15H6ZM6 11h12M10 3v8M9 15h.1M15 15h.1M8 1h8',
  gift: 'M3 10h18v4H3Zm2 4v8h14v-8M12 10v12M12 10C0 8 7-4 12 10Zm0 0C24 8 17-4 12 10Z',
  star: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  plane: 'm2 13 8-3V3c0-3 4-3 4 0v7l8 3v3l-8-1v5l3 2H7l3-2v-5l-8 1Z',
  coin: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v12',
  cup: 'M7 3h10v7a5 5 0 0 1-10 0ZM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4m-5 3v6m-5 0h10',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M9 3l1-2h4l1 2 3 2h3l2 4-2 3 1 4-3 3h-4l-3 3-4-2-3-1-2-4 1-4-1-3 3-4Z',
  chat: 'M21 11a9 9 0 0 1-9 9H3l2-5a9 9 0 1 1 16-4ZM8 10h.1M12 10h.1M16 10h.1',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  hat: 'M2 17 12 4l10 13c-6 4-14 4-20 0Zm0 0c6-3 14-3 20 0M9 20v2h6v-2',
  boat: 'M2 15h20l-5 6H7ZM12 2v13M12 3 4 12h8m2-8 6 8h-6',
  bike: 'M8 17a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm16 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 17l5-9 6 9h5L15 5h-3M7 8h5',
  lantern: 'M8 3h8m-4-3v3M5 6h14v12H5Zm3-3L5 6m11-3 3 3M8 18l1 3h6l1-3M12 21v3M9 6v12m6-12v12',
}
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="h-5 w-5 shrink-0"
  >
    <path :d="paths[name] || paths.star" />
  </svg>
</template>
