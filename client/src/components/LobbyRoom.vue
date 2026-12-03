<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import DemoNotice from './DemoNotice.vue'
import PlayerSlot from './PlayerSlot.vue'
import RoomCodeBadge from './RoomCodeBadge.vue'

const props = defineProps({
  room: {
    type: Object,
    required: true,
  },
  players: {
    type: Array,
    required: true,
  },
  currentUser: {
    type: Object,
    default: null,
  },
  isHost: {
    type: Boolean,
    default: false,
  },
  canStart: {
    type: Boolean,
    default: false,
  },
  startDisabledReason: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['add-bot', 'remove-bot', 'toggle-ready', 'start-game', 'leave-room'])

const showLeaveConfirm = ref(false)

function handleKeydown(event) {
  if (event.key === 'Escape' && showLeaveConfirm.value) {
    showLeaveConfirm.value = false
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <section class="lobby-room" aria-label="Phòng chờ">
    <div class="lobby-container">
      <div class="lobby-top">
        <div>
          <button type="button" class="back-btn" @click="showLeaveConfirm = true">
            ← Quay lại
          </button>
          <h1>Phòng chờ ván đấu</h1>
        </div>
        <RoomCodeBadge :code="room.code" />
      </div>

      <DemoNotice />

      <div class="slots-grid">
        <PlayerSlot
          v-for="idx in 4"
          :key="idx"
          :slot-index="idx - 1"
          :player="players[idx - 1] || null"
          :is-host-view="isHost"
          @add-bot="$emit('add-bot')"
          @remove-bot="$emit('remove-bot', $event)"
        />
      </div>

      <div class="lobby-footer">
        <div class="start-status">
          <p v-if="isHost && !canStart" class="status-reason" role="status">
            {{ startDisabledReason }}
          </p>
          <p v-else class="status-ready">
            {{ players.length }}/4 người chơi · Sẵn sàng khởi hành!
          </p>
        </div>

        <div class="lobby-cta">
          <button
            v-if="!isHost && currentUser"
            type="button"
            class="btn-ready"
            :class="{ 'is-active': currentUser.ready }"
            @click="$emit('toggle-ready')"
          >
            {{ currentUser.ready ? 'Hủy sẵn sàng' : 'Sẵn sàng' }}
          </button>

          <button
            v-if="isHost"
            type="button"
            class="btn-start"
            :disabled="!canStart"
            @click="$emit('start-game')"
          >
            Bắt đầu
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="showLeaveConfirm"
      class="confirm-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-dialog-title"
    >
      <div class="confirm-dialog">
        <h2 id="leave-dialog-title">Rời phòng?</h2>
        <p>Phòng demo hiện tại sẽ bị đóng nếu bạn quay lại màn hình chính.</p>
        <div class="confirm-actions">
          <button type="button" class="btn-cancel" @click="showLeaveConfirm = false">Ở lại</button>
          <button type="button" class="btn-confirm-leave" @click="$emit('leave-room')">Rời phòng</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lobby-room {
  display: grid;
  place-items: center;
  min-height: calc(100vh - 140px);
  padding: 16px 0;
}

.lobby-container {
  width: min(860px, 100%);
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: clamp(18px, 3vw, 28px);
  border: 1px solid #dce1d1;
  border-radius: 22px;
  background: #fffefa;
  box-shadow: 0 14px 34px rgb(42 68 48 / 8%);
}

.lobby-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.back-btn {
  min-height: 44px;
  padding: 6px 12px;
  margin-bottom: 6px;
  border: 1px solid #d5dfd0;
  border-radius: 10px;
  background: #f4f7f0;
  color: #2f493b;
  font-weight: 600;
  cursor: pointer;
}

.lobby-top h1 {
  margin: 0;
  color: #274c3d;
  font-size: clamp(1.3rem, 2.4vw, 1.75rem);
  font-weight: 800;
}

.slots-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.lobby-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-top: 12px;
  border-top: 1px solid #e8e4d8;
  flex-wrap: wrap;
}

.status-reason {
  margin: 0;
  font-size: 0.88rem;
  font-weight: 600;
  color: #b94f40;
}

.status-ready {
  margin: 0;
  font-size: 0.88rem;
  font-weight: 600;
  color: #34745d;
}

.lobby-cta {
  display: flex;
  gap: 10px;
}

.btn-start,
.btn-ready {
  min-height: 46px;
  padding: 10px 24px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  border: 1px solid transparent;
}

.btn-start {
  background: #34745d;
  color: #fff;
}

.btn-start:disabled {
  background: #cbd5cd;
  color: #6b7b6e;
  cursor: not-allowed;
}

.btn-ready {
  background: #f4f7f0;
  border-color: #34745d;
  color: #34745d;
}

.btn-ready.is-active {
  background: #34745d;
  color: #fff;
}

.confirm-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgb(25 38 30 / 45%);
}

.confirm-dialog {
  width: min(400px, 100%);
  padding: 22px;
  border-radius: 18px;
  background: #fffefa;
  box-shadow: 0 18px 40px rgb(0 0 0 / 20%);
}

.confirm-dialog h2 {
  margin: 0 0 8px;
  font-size: 1.2rem;
  color: #274c3d;
}

.confirm-dialog p {
  margin: 0 0 18px;
  font-size: 0.9rem;
  color: #536457;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-cancel,
.btn-confirm-leave {
  min-height: 44px;
  padding: 8px 16px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}

.btn-cancel {
  border: 1px solid #d5dfd0;
  background: #f4f7f0;
  color: #2f493b;
}

.btn-confirm-leave {
  border: 1px solid #c95442;
  background: #c95442;
  color: #fff;
}

@media (max-width: 720px) {
  .slots-grid {
    grid-template-columns: 1fr;
  }

  .lobby-cta,
  .btn-start,
  .btn-ready {
    width: 100%;
  }
}
</style>
