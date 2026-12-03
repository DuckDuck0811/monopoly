<script setup>
import { ref } from 'vue'
import DemoNotice from './DemoNotice.vue'

const emit = defineEmits(['create-room', 'join-room'])

const displayName = ref('Minh Anh')
const roomCode = ref('')
const joinError = ref('')

function handleCreate() {
  joinError.value = ''
  emit('create-room', displayName.value)
}

function handleCodeInput(event) {
  roomCode.value = event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
  if (joinError.value) joinError.value = ''
}

function handleJoin() {
  emit('join-room', {
    code: roomCode.value,
    name: displayName.value,
    onError: (msg) => {
      joinError.value = msg
    },
  })
}
</script>

<template>
  <section class="lobby-entry" aria-label="Màn hình vào phòng">
    <div class="entry-card">
      <div class="entry-header">
        <p class="entry-eyebrow">Một vòng Việt Nam</p>
        <h1>Chào mừng đến Bàn cờ Việt Nam</h1>
        <p class="entry-subtitle">Tạo phòng mới để thêm bot thử nghiệm hoặc nhập mã phòng demo hiện có.</p>
      </div>

      <DemoNotice />

      <div class="entry-field">
        <label for="player-display-name">Tên hiển thị</label>
        <input
          id="player-display-name"
          v-model="displayName"
          type="text"
          maxlength="20"
          placeholder="Nhập tên của bạn (tối đa 20 ký tự)"
        />
      </div>

      <div class="entry-actions">
        <div class="action-box action-box--create">
          <h2>Tạo phòng mới</h2>
          <p>Sinh mã phòng 6 ký tự và làm chủ phòng.</p>
          <button type="button" class="btn-primary" @click="handleCreate">
            Tạo phòng
          </button>
        </div>

        <div class="action-box action-box--join">
          <h2>Tham gia bằng mã</h2>
          <p>Nhập mã 6 ký tự của phòng đang mở trên trình duyệt này.</p>
          <div class="join-row">
            <input
              id="join-room-code"
              :value="roomCode"
              type="text"
              maxlength="6"
              placeholder="VD: AB3K9P"
              aria-label="Mã phòng"
              @input="handleCodeInput"
              @keyup.enter="handleJoin"
            />
            <button type="button" class="btn-secondary" @click="handleJoin">
              Vào phòng
            </button>
          </div>
          <p v-if="joinError" class="join-error" role="alert">{{ joinError }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lobby-entry {
  display: grid;
  place-items: center;
  min-height: calc(100vh - 140px);
  padding: 16px 0;
}

.entry-card {
  width: min(760px, 100%);
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: clamp(18px, 3vw, 32px);
  border: 1px solid #dce1d1;
  border-radius: 22px;
  background: #fffefa;
  box-shadow: 0 14px 34px rgb(42 68 48 / 8%);
}

.entry-eyebrow {
  margin: 0 0 4px;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: #6b7b6e;
}

.entry-header h1 {
  margin: 0;
  color: #274c3d;
  font-size: clamp(1.35rem, 2.5vw, 1.85rem);
  font-weight: 800;
}

.entry-subtitle {
  margin: 6px 0 0;
  color: #536457;
  font-size: 0.92rem;
}

.entry-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.entry-field label {
  font-size: 0.85rem;
  font-weight: 700;
  color: #35473c;
}

.entry-field input,
.join-row input {
  min-height: 44px;
  padding: 10px 14px;
  border: 1px solid #cfd8c9;
  border-radius: 12px;
  background: #f9faf6;
  color: #213529;
  font: inherit;
  font-size: 0.95rem;
}

.entry-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.action-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border: 1px solid #e5e5d9;
  border-radius: 16px;
  background: #f7f8f2;
}

.action-box h2 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: #2b4939;
}

.action-box p {
  margin: 0;
  font-size: 0.84rem;
  color: #5b6d60;
}

.join-row {
  display: flex;
  gap: 8px;
}

.join-row input {
  flex: 1;
  min-width: 0;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 700;
}

.btn-primary,
.btn-secondary {
  min-height: 44px;
  padding: 10px 18px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.92rem;
  cursor: pointer;
  border: 1px solid transparent;
}

.btn-primary {
  margin-top: auto;
  background: #34745d;
  color: #fff;
}

.btn-primary:hover {
  background: #285c49;
}

.btn-secondary {
  background: #c95442;
  color: #fff;
  flex-shrink: 0;
}

.btn-secondary:hover {
  background: #b14535;
}

.join-error {
  color: #b94f40 !important;
  font-weight: 600;
  font-size: 0.82rem !important;
}

@media (max-width: 720px) {
  .entry-actions {
    grid-template-columns: 1fr;
  }
}
</style>
