<script setup>
import { computed } from 'vue'
import { TOKEN_PRESETS } from '../composables/useLobby'

const props = defineProps({
  slotIndex: {
    type: Number,
    required: true,
  },
  player: {
    type: Object,
    default: null,
  },
  isHostView: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['add-bot', 'remove-bot'])

const token = computed(() =>
  TOKEN_PRESETS.find((t) => t.id === props.player?.tokenId) || TOKEN_PRESETS[props.slotIndex % TOKEN_PRESETS.length],
)
</script>

<template>
  <article
    class="player-slot"
    :class="{
      'is-empty': !player,
      'is-ready': player?.ready,
      'is-host': player?.isHost,
    }"
  >
    <template v-if="player">
      <div class="slot-header">
        <span class="slot-avatar" :style="{ background: token.hex }" :title="`Quân cờ ${token.label}`">
          {{ player.initials }}
        </span>
        <div class="slot-identity">
          <div class="slot-name-row">
            <strong>{{ player.name }}</strong>
            <span v-if="player.isHost" class="role-badge role-badge--host">Chủ phòng</span>
            <span v-else-if="player.type === 'bot'" class="role-badge role-badge--bot">Bot</span>
          </div>
          <span class="slot-token-label">
            Quân cờ: <i class="token-symbol" :style="{ color: token.hex }">{{ token.symbol }}</i> {{ token.label }}
          </span>
        </div>
      </div>

      <div class="slot-footer">
        <span class="ready-pill" :class="player.ready ? 'ready-pill--yes' : 'ready-pill--no'">
          {{ player.isHost ? 'Chủ phòng' : player.ready ? 'Sẵn sàng' : 'Chưa sẵn sàng' }}
        </span>
        <button
          v-if="isHostView && player.type === 'bot'"
          type="button"
          class="slot-action-btn slot-action-btn--remove"
          :aria-label="`Xóa ${player.name}`"
          @click="$emit('remove-bot', player.id)"
        >
          Xóa bot
        </button>
      </div>
    </template>

    <template v-else>
      <div class="empty-slot-content">
        <span class="empty-index">Vị trí {{ slotIndex + 1 }}</span>
        <p>Đang trống</p>
        <button
          v-if="isHostView"
          type="button"
          class="slot-action-btn slot-action-btn--add"
          @click="$emit('add-bot')"
        >
          + Thêm bot
        </button>
      </div>
    </template>
  </article>
</template>

<style scoped>
.player-slot {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  min-height: 124px;
  padding: 14px;
  border: 1px solid #d5dfd0;
  border-radius: 16px;
  background: #fffefa;
  box-shadow: 0 6px 16px rgb(46 57 42 / 5%);
}

.player-slot.is-host {
  border-color: #c95442;
  background: #fff9f6;
}

.player-slot.is-empty {
  border-style: dashed;
  background: #f4f6ee;
  box-shadow: none;
}

.slot-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.slot-avatar {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 12px;
  color: #fff;
  font-weight: 800;
  font-size: 0.95rem;
}

.slot-identity {
  min-width: 0;
  flex: 1;
}

.slot-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.slot-name-row strong {
  color: #213529;
  font-size: 1rem;
  word-break: break-word;
}

.role-badge {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
}

.role-badge--host {
  background: #c95442;
  color: #fff;
}

.role-badge--bot {
  background: #e2e8f0;
  color: #334155;
}

.slot-token-label {
  display: block;
  margin-top: 2px;
  font-size: 0.78rem;
  color: #5b6d60;
}

.token-symbol {
  font-style: normal;
  font-weight: 700;
}

.slot-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ready-pill {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
}

.ready-pill--yes {
  background: #e6f4ec;
  color: #25664c;
}

.ready-pill--no {
  background: #f5efe0;
  color: #8a6427;
}

.empty-slot-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-align: center;
}

.empty-index {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #78867a;
}

.empty-slot-content p {
  margin: 0;
  font-size: 0.88rem;
  color: #6b7b6e;
}

.slot-action-btn {
  min-height: 44px;
  padding: 8px 14px;
  border-radius: 10px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}

.slot-action-btn--add {
  border: 1px solid #34745d;
  background: #34745d;
  color: #fff;
}

.slot-action-btn--remove {
  border: 1px solid #e2c5bf;
  background: #fff5f3;
  color: #b94f40;
}
</style>
