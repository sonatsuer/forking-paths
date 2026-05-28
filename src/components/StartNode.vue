<template>
  <div class="start-node">
    <div class="label">start</div>
    <textarea
      ref="textareaRef"
      v-model="text"
      class="input"
      placeholder="Start here."
      rows="3"
      @keydown.ctrl.enter="submit"
    />
    <button
      class="send-btn"
      :disabled="!text.trim() || !settings.apiKey"
      :title="!settings.apiKey ? 'Cannot ask a question without an API key' : undefined"
      @click="submit"
    >
      Send
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'

const emit = defineEmits<{ submit: [text: string] }>()
const text = ref('')
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const settings = useSettingsStore()

onMounted(() => textareaRef.value?.focus())

function submit() {
  const t = text.value.trim()
  if (!t || !settings.apiKey) return
  emit('submit', t)
  text.value = ''
}
</script>

<style scoped>
.start-node {
  background: #1e1635;
  border: 1.5px solid #6b47d6;
  border-radius: 12px;
  padding: 16px;
  width: 450px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: 0 4px 24px rgba(107, 71, 214, 0.2);
}
.label {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #9b7af5;
}
.input {
  background: #150f2a;
  border: 1px solid #3d3060;
  border-radius: 8px;
  color: #e2e4f0;
  font-size: 0.875rem;
  padding: 10px 12px;
  resize: vertical;
  line-height: 1.5;
  outline: none;
  transition: border-color 0.2s;
}
.input:focus { border-color: #6b47d6; }
.send-btn {
  align-self: flex-end;
  background: #6b47d6;
  border: none;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 7px 16px;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: background 0.15s;
}
.send-btn:hover:not(:disabled) { background: #5a38be; }
.send-btn:disabled { opacity: 0.4; cursor: not-allowed; }
</style>
