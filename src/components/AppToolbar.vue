<template>
  <header class="toolbar">
    <div class="brand">
      <span class="app-title">Forking Paths</span>
      <a
        href="https://github.com/sonatsuer/forking-paths"
        target="_blank"
        rel="noopener"
        class="source-link"
        title="Source code on GitHub"
      >GitHub ↗</a>
    </div>
    <div class="mode-toggle">
      <button
        class="btn-mode"
        :class="{ active: settings.displayMode === 'tree' }"
        @click="settings.displayMode = 'tree'"
      >
        Tree
      </button>
      <button
        class="btn-mode"
        :class="{ active: settings.displayMode === 'document' }"
        @click="settings.displayMode = 'document'"
      >
        Document
      </button>
    </div>
    <div class="actions">
      <button class="btn" @click="onExportPng">Export PNG</button>
      <button class="btn" @click="onExportJson">Export JSON</button>
      <button class="btn" @click="onExportMarkdown">Export MD</button>
      <button class="btn" @click="fileInputRef?.click()">Import JSON</button>
      <button class="btn btn-settings" @click="emit('openSettings')">Settings</button>
      <input
        ref="fileInputRef"
        type="file"
        accept=".json"
        style="display:none"
        @change="onFileChange"
      >
    </div>
  </header>

  <ImportDialog
    v-if="dialogMode"
    :mode="dialogMode"
    :message="dialogMessage"
    @close="dialogMode = null"
    @confirm="onConfirmImport"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useTreeStore } from '@/stores/treeStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { downloadJson, parseJsonFile } from '@/utils/exportJson'
import { exportMarkdown } from '@/utils/exportMarkdown'
import type { ExportPayload } from '@/types/tree'
import ImportDialog from './ImportDialog.vue'

const props = defineProps<{
  onExportPngRequest: () => void
}>()

const emit = defineEmits<{ openSettings: [] }>()

const store    = useTreeStore()
const settings = useSettingsStore()
const fileInputRef = ref<HTMLInputElement | null>(null)
const dialogMode = ref<'confirm-overwrite' | 'success' | 'error' | null>(null)
const dialogMessage = ref('')
let pendingPayload: ExportPayload | null = null

function onExportPng() {
  props.onExportPngRequest()
}

function onExportJson() {
  downloadJson(store.exportState())
}

function onExportMarkdown() {
  exportMarkdown(store.nodes, store.rootId)
}

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!fileInputRef.value) return
  fileInputRef.value.value = ''   // reset so same file can be re-imported
  if (!file) return

  const result = await parseJsonFile(file)
  if (!result.ok) {
    dialogMessage.value = result.error
    dialogMode.value = 'error'
    return
  }

  if (store.hasConversation) {
    pendingPayload = result.payload
    dialogMode.value = 'confirm-overwrite'
  } else {
    doImport(result.payload, result.nodeCount)
  }
}

function onConfirmImport() {
  if (!pendingPayload) return
  const count = Object.keys(pendingPayload.tree.nodes).length
  doImport(pendingPayload, count)
}

function doImport(payload: ExportPayload, nodeCount: number) {
  store.importTree(payload)
  pendingPayload = null
  dialogMessage.value = `${nodeCount} node${nodeCount !== 1 ? 's' : ''}`
  dialogMode.value = 'success'
}
</script>

<style scoped>
.toolbar {
  height: 48px;
  background: #1a1d27;
  border-bottom: 1px solid #2e3148;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  flex-shrink: 0;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.app-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: #9b7af5;
  letter-spacing: 0.03em;
}
.source-link {
  font-size: 0.75rem;
  color: #6b6f9a;
  text-decoration: none;
}
.source-link:hover { color: #9b9fc0; }
.mode-toggle {
  display: flex;
  border: 1px solid #3d4266;
  border-radius: 7px;
  overflow: hidden;
}
.btn-mode {
  background: #1a1d27;
  border: none;
  color: #6b6f9a;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.78rem;
  padding: 5px 14px;
  transition: background 0.15s, color 0.15s;
}
.btn-mode + .btn-mode { border-left: 1px solid #3d4266; }
.btn-mode:hover { color: #e2e4f0; }
.btn-mode.active { background: #222536; color: #e2e4f0; }
.actions { display: flex; gap: 8px; }
.btn {
  background: #222536;
  border: 1px solid #3d4266;
  border-radius: 7px;
  color: #8b8fa8;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.78rem;
  padding: 5px 12px;
  transition: color 0.15s, border-color 0.15s;
}
.btn:hover { color: #e2e4f0; border-color: #6b6f9a; }
.btn-settings { margin-left: 8px; border-color: #4f6ef755; color: #9b7af5; }
.btn-settings:hover { border-color: #9b7af5; color: #c0a8ff; }
</style>
