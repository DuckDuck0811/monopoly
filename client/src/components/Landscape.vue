<script setup>
defineProps({
  small: {
    type: Boolean,
    default: false,
  },
  sun: {
    type: Boolean,
    default: true,
  },
})
</script>

<template>
  <svg
    viewBox="0 0 640 330"
    role="img"
    aria-label="Minh họa phong cảnh Việt Nam, núi non, chùa và phố Hội An"
    class="w-full"
    :class="small ? 'h-36' : 'h-full'"
  >
    <circle v-if="sun" cx="475" cy="70" r="40" fill="#f3c965" />
    <path
      d="M0 225 75 130l60 64 62-100 93 131 67-67 100 87 90-85 93 77v93H0Z"
      fill="#b6ceba"
    />
    <path
      d="m0 265 112-76 90 79 92-66 100 82 100-50 146 55v41H0Z"
      fill="#88b6a0"
    />
    <path d="M0 288c117-38 180 41 290 3s230-20 350 14v25H0Z" fill="#64a79a" />
    <g fill="#f1d8a1" stroke="#af7750" stroke-width="2">
      <path d="M362 227h61v61h-61Z" />
      <path d="M425 239h56v49h-56Z" />
      <path d="M487 219h65v69h-65Z" />
    </g>
    <g fill="#b76647">
      <path d="m353 229 39-31 40 31Z" />
      <path d="m418 241 35-27 36 27Z" />
      <path d="m477 222 42-34 43 34Z" />
    </g>
    <g fill="#5b8272">
      <path d="M141 205h70v79h-70Z" />
      <path d="m126 209 50-30 51 30Zm4-24 46-28 46 28Zm10-24 36-29 36 29Z" />
    </g>
    <g fill="#704f3c">
      <path d="M378 257h12v31h-12Zm21-17h10v13h-10Zm40 19h11v29h-11Zm64-9h13v38h-13Zm22-18h11v14h-11Z" />
    </g>
    <path
      d="M54 282v-81m0 13c-31-26-45-2-45-2 22-4 35 7 45 10m0-14c17-31 39-19 44-11-26-2-32 11-44 20"
      stroke="#477c64"
      stroke-width="5"
      fill="none"
    />
    <path d="m252 304 24 13h44l16-13Z" fill="#bd7851" />
    <path d="M293 300v-54l-30 50h30" fill="#fff2cd" />
  </svg>
</template>
