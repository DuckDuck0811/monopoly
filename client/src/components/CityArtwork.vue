<script setup>
import { computed } from 'vue'

const props = defineProps({
  city: {
    type: Object,
    required: true,
  },
  illustrated: {
    type: Boolean,
    default: false,
  },
})

const accent = computed(() => {
  if (props.city.region === 'Bắc') return '#a84e40'
  if (props.city.region === 'Trung') return '#986e27'
  return '#38775d'
})
</script>

<template>
  <svg
    v-if="!illustrated"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    :stroke="accent"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="h-4 w-4 shrink-0"
  >
    <path :d="city.shape" />
  </svg>

  <svg
    v-else
    viewBox="0 0 360 125"
    role="img"
    :aria-label="`Minh họa ${city.landmark}, ${city.name}`"
    class="h-28 w-full"
  >
    <path fill="#eaf0df" d="M0 0h360v125H0z" />
    <circle cx="277" cy="32" r="19" fill="#eed092" />
    <path
      d="m0 94 48-38 40 29 40-47 67 61 51-35 42 24 38-35 34 42v30H0Z"
      fill="#c6d9bf"
    />
    <path d="M0 110q60-20 120-1t120 0 120 1v15H0Z" fill="#88b6a0" />
    <g
      transform="translate(139 11) scale(4)"
      fill="#fff3d4"
      :stroke="accent"
      stroke-width=".55"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path :d="city.shape" />
    </g>
    <path d="M28 30h30m-15-5h27m234 37h24" stroke="#fffdf6" stroke-width="3" stroke-linecap="round" />
  </svg>
</template>
