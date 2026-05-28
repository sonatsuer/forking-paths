<template>
  <div class="overlay">
    <div class="card">
      <h2 class="title">Enter your Gemini API key</h2>
      <p class="hint">
        The key is stored in your browser's session storage and is cleared when you close the tab.
        <a
          href="https://aistudio.google.com/app/apikey"
          target="_blank"
          rel="noopener"
          class="link"
        >Get a key at Google AI Studio ↗</a>
      </p>

      <div class="field">
        <input
          ref="inputRef"
          v-model="keyDraft"
          :type="showKey ? 'text' : 'password'"
          class="key-input"
          placeholder="AIza…"
          autocomplete="off"
          spellcheck="false"
          @keydown.enter="submit"
        >
        <button class="toggle-btn" @click="showKey = !showKey">
          {{ showKey ? 'Hide' : 'Show' }}
        </button>
      </div>

      <button
        class="submit-btn"
        :disabled="!keyDraft.trim()"
        @click="submit"
      >
        Continue
      </button>
      <button class="skip-btn" @click="settings.skip()">
        Skip — I just want to view or import a tree
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'

const settings = useSettingsStore()
const keyDraft  = ref('')
const showKey   = ref(false)
const inputRef  = ref<HTMLInputElement | null>(null)

onMounted(() => inputRef.value?.focus())

function submit() {
  if (!keyDraft.value.trim()) return
  settings.setApiKey(keyDraft.value)
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: #0f1117cc;
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}
.card {
  background: #1a1d27;
  border: 1px solid #2e3148;
  border-radius: 12px;
  padding: 32px 36px;
  width: 420px;
  max-width: calc(100vw - 32px);
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #e2e4f0;
}
.hint {
  margin: 0;
  font-size: 0.82rem;
  color: #6b6f9a;
  line-height: 1.5;
}
.link { color: #9b7af5; text-decoration: none; }
.link:hover { text-decoration: underline; }

.field {
  display: flex;
  gap: 8px;
}
.key-input {
  flex: 1;
  background: #12141e;
  border: 1px solid #3d4266;
  border-radius: 7px;
  color: #e2e4f0;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  padding: 8px 12px;
  outline: none;
  min-width: 0;
}
.key-input:focus { border-color: #4f6ef7; }
.toggle-btn {
  background: #222536;
  border: 1px solid #3d4266;
  border-radius: 7px;
  color: #8b8fa8;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.78rem;
  padding: 8px 12px;
  white-space: nowrap;
}
.toggle-btn:hover { color: #e2e4f0; }

.submit-btn {
  background: #4f6ef7;
  border: none;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  padding: 10px 0;
  transition: background 0.15s;
}
.submit-btn:hover:not(:disabled) { background: #3d5ce0; }
.submit-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.skip-btn {
  background: none;
  border: none;
  color: #6b6f9a;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.78rem;
  padding: 4px 0;
  text-align: center;
  transition: color 0.15s;
}
.skip-btn:hover { color: #9b9fc0; }
</style>
