<script setup>
import { ref } from 'vue'

const props = defineProps({
  code: {
    type: String,
    required: true,
  },
})

const copied = ref(false)
let copyTimer = null

async function copyCode() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.code)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = props.code
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="room-code-badge">
    <div class="code-info">
      <span class="code-label">Mã phòng</span>
      <strong class="code-value">{{ code }}</strong>
    </div>
    <button
      type="button"
      class="copy-btn"
      :aria-label="`Sao chép mã phòng ${code}`"
      @click="copyCode"
    >
      {{ copied ? 'Đã sao chép' : 'Sao chép' }}
    </button>
  </div>
</template>

<style scoped>
.room-code-badge {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px 8px 16px;
  border: 1px solid #d5dfd0;
  border-radius: 14px;
  background: #fffefa;
}

.code-info {
  display: flex;
  flex-direction: column;
}

.code-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #6b7b6e;
}

.code-value {
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: #2b4939;
}

.copy-btn {
  min-height: 44px;
  padding: 8px 14px;
  border: 1px solid #34745d;
  border-radius: 10px;
  background: #34745d;
  color: #fff;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 140ms ease;
}

.copy-btn:hover {
  background: #285c49;
}
</style>
