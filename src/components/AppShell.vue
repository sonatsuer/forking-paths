<template>
  <div class="shell">
    <AppToolbar
      :on-export-png-request="handleExportPng"
      @open-settings="showSettings = true"
    />
    <TreeCanvas ref="canvasRef" class="canvas" />
  </div>

  <TokenModal v-if="!settings.apiKey && !settings.skipped" />
  <SettingsPanel v-if="showSettings" @close="showSettings = false" />
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTreeStore } from '@/stores/treeStore'
import { useSettingsStore } from '@/stores/settingsStore'
import AppToolbar from './AppToolbar.vue'
import TreeCanvas from './TreeCanvas.vue'
import TokenModal from './TokenModal.vue'
import SettingsPanel from './SettingsPanel.vue'
import { exportPng } from '@/utils/exportPng'

const store    = useTreeStore()
const settings = useSettingsStore()
const canvasRef    = ref<InstanceType<typeof TreeCanvas> | null>(null)
const showSettings = ref(false)

onMounted(() => store.initTree())

async function handleExportPng() {
  const canvas = canvasRef.value
  if (!canvas?.svgRef) return
  await exportPng(canvas.svgRef)
}
</script>

<style scoped>
.shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}
.canvas {
  flex: 1;
  min-height: 0;
}
</style>
