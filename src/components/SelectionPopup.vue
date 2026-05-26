<template>
  <Teleport to="body">
    <div
      class="popup"
      :style="{ top: `${top}px`, left: `${left}px` }"
      @mousedown.stop.prevent
    >
      <button class="popup-btn" @click="onExpand">Can you expand on this?</button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  selectionText: string
  rect: DOMRect
}>()

const emit = defineEmits<{
  expand: [question: string]
}>()

const top = computed(() => props.rect.bottom + window.scrollY + 6)
const left = computed(() => props.rect.left + window.scrollX)

function onExpand() {
  emit('expand', `Can you expand on "${props.selectionText}"?`)
}
</script>

<style scoped>
.popup {
  position: absolute;
  z-index: 900;
  background: #1a1d27;
  border: 1px solid #3d4266;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 200px;
}
.popup-btn {
  background: none;
  border: none;
  padding: 9px 14px;
  font-size: 0.8rem;
  color: #8b8fa8;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  transition: background 0.15s, color 0.15s;
}
.popup-btn:hover { background: #222536; color: #e2e4f0; }
.popup-btn + .popup-btn { border-top: 1px solid #2e3148; }
</style>
