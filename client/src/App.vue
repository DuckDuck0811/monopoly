<script setup>
import GameBoard from './components/GameBoard.vue'
</script>

<template>
  <main class="app-shell">
    <header class="app-header">
      <div>
        <p class="eyebrow">BOARD GAME · VIỆT NAM</p>
        <h1>Vòng quanh Việt Nam</h1>
      </div>
      <span class="prototype-badge">Bản thử nghiệm</span>
    </header>

    <GameBoard />
  </main>
</template>
