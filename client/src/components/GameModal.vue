<script setup>
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'

defineProps({
  title: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['close'])
const dialog = ref(null)
const titleId = useId()
let previousFocus

function onKeydown(event) {
  if (event.key === 'Escape') {
    emit('close')
    return
  }

  if (event.key !== 'Tab') return

  const controls = dialog.value?.querySelectorAll(
    'button:not(:disabled), input:not(:disabled), select:not(:disabled), [href], [tabindex]:not([tabindex="-1"])',
  )
  if (!controls?.length) return

  const first = controls[0]
  const last = controls[controls.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

onMounted(() => {
  previousFocus = document.activeElement
  dialog.value?.querySelector('button, input, select')?.focus()
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  previousFocus?.focus?.()
})
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#203a32]/45 p-5 backdrop-blur-sm"
      @click.self="emit('close')"
    >
      <section
        ref="dialog"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        tabindex="-1"
        class="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-[#fffdf7] p-6 text-[#31463d] shadow-2xl"
      >
        <div class="mb-4 flex items-center justify-between gap-3">
          <h2 :id="titleId" class="text-xl font-bold">{{ title }}</h2>
          <button
            type="button"
            aria-label="Đóng"
            class="min-h-11 w-11 rounded-xl bg-stone-100 text-2xl transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-teal-700"
            @click="emit('close')"
          >
            ×
          </button>
        </div>
        <slot />
      </section>
    </div>
  </Teleport>
</template>
