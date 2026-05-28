<template>
  <div class="overlay" @mousedown.self="emit('close')">
    <div class="panel">
      <div class="panel-header">
        <h2 class="panel-title">Settings</h2>
        <button class="close-btn" @click="emit('close')">✕</button>
      </div>

      <!-- Model -->
      <div class="section">
        <label class="label">
          Model
          <span v-if="settings.modelsLoading" class="loading-badge">fetching…</span>
        </label>
        <select v-model="modelDraft" class="select" :disabled="settings.modelsLoading">
          <option v-for="m in settings.availableModels" :key="m.id" :value="m.id">
            {{ m.label }}
          </option>
        </select>
      </div>

      <!-- System prompt -->
      <div class="section">
        <label class="label">System prompt</label>
        <textarea
          v-model="systemPromptDraft"
          class="textarea"
          rows="5"
          placeholder="Optional instructions prepended to every conversation…"
        />
      </div>

      <!-- API key -->
      <div class="section">
        <label class="label">API key</label>
        <div v-if="!changingKey" class="key-row">
          <span class="key-mask">{{ maskedKey }}</span>
          <button class="text-btn" @click="startChangeKey">Change</button>
        </div>
        <div v-else class="field">
          <input
            ref="keyInputRef"
            v-model="keyDraft"
            :type="showKey ? 'text' : 'password'"
            class="key-input"
            placeholder="AIza…"
            autocomplete="off"
            spellcheck="false"
          >
          <button class="toggle-btn" @click="showKey = !showKey">
            {{ showKey ? 'Hide' : 'Show' }}
          </button>
        </div>
        <p class="key-hint">
          <template v-if="changingKey">Leave blank to keep the current key. </template>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener"
            class="key-link"
          >Get a key at Google AI Studio ↗</a>
        </p>
      </div>

      <!-- Save -->
      <div class="footer">
        <button class="cancel-btn" @click="emit('close')">Cancel</button>
        <button class="save-btn" @click="save">Save</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'

const emit = defineEmits<{ close: [] }>()

const settings = useSettingsStore()

const modelDraft        = ref(settings.model)
const systemPromptDraft = ref(settings.systemPrompt)
const changingKey       = ref(false)
const keyDraft          = ref('')
const showKey           = ref(false)
const keyInputRef       = ref<HTMLInputElement | null>(null)

const maskedKey = computed(() => {
  const k = settings.apiKey
  if (!k) return '(no key set)'
  if (k.length <= 8) return '••••••••'
  return k.slice(0, 6) + '••••••••' + k.slice(-4)
})

async function startChangeKey() {
  changingKey.value = true
  await nextTick()
  keyInputRef.value?.focus()
}

function save() {
  settings.model        = modelDraft.value
  settings.systemPrompt = systemPromptDraft.value
  if (changingKey.value && keyDraft.value.trim()) {
    settings.setApiKey(keyDraft.value.trim())
  }
  emit('close')
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: #0f1117aa;
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 150;
}
.panel {
  background: #1a1d27;
  border: 1px solid #2e3148;
  border-radius: 12px;
  padding: 28px 32px;
  width: 460px;
  max-width: calc(100vw - 32px);
  max-height: calc(100vh - 64px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.panel-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #e2e4f0;
}
.close-btn {
  background: none;
  border: none;
  color: #6b6f9a;
  cursor: pointer;
  font-size: 1rem;
  padding: 4px 8px;
  border-radius: 6px;
}
.close-btn:hover { color: #e2e4f0; background: #222536; }

.section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #9b9fc0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  display: flex;
  align-items: center;
  gap: 8px;
}
.loading-badge {
  font-size: 0.72rem;
  font-weight: 400;
  text-transform: none;
  letter-spacing: 0;
  color: #6b6f9a;
}
.select {
  background: #12141e;
  border: 1px solid #3d4266;
  border-radius: 7px;
  color: #e2e4f0;
  font-family: inherit;
  font-size: 0.88rem;
  padding: 8px 12px;
  outline: none;
  cursor: pointer;
}
.select:focus { border-color: #4f6ef7; }
.textarea {
  background: #12141e;
  border: 1px solid #3d4266;
  border-radius: 7px;
  color: #e2e4f0;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 10px 12px;
  resize: vertical;
  outline: none;
  line-height: 1.5;
}
.textarea:focus { border-color: #4f6ef7; }

.key-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.key-mask {
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  color: #6b6f9a;
}
.text-btn {
  background: none;
  border: 1px solid #3d4266;
  border-radius: 6px;
  color: #9b7af5;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.78rem;
  padding: 4px 10px;
}
.text-btn:hover { border-color: #9b7af5; }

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
.key-hint {
  margin: 0;
  font-size: 0.78rem;
  color: #6b6f9a;
}
.key-link { color: #9b7af5; text-decoration: none; }
.key-link:hover { text-decoration: underline; }

.footer {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  padding-top: 4px;
}
.cancel-btn {
  background: #222536;
  border: 1px solid #3d4266;
  border-radius: 7px;
  color: #8b8fa8;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.82rem;
  padding: 8px 16px;
}
.cancel-btn:hover { color: #e2e4f0; }
.save-btn {
  background: #4f6ef7;
  border: none;
  border-radius: 7px;
  color: #fff;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 8px 20px;
}
.save-btn:hover { background: #3d5ce0; }
</style>
