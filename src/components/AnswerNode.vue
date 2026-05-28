<template>
  <div class="a-node">
    <div class="node-header">
      <span class="label">answer</span>
      <NodeToolbar :can-prune="false">
        <button
          class="btn-branch"
          :disabled="!settings.apiKey"
          :title="settings.apiKey ? 'New question from here' : 'Cannot ask a question without an API key'"
          @click="openInlineInput"
        >
          + Ask
        </button>
      </NodeToolbar>
    </div>

    <div ref="contentRef" class="content">{{ node.content }}</div>

    <SelectionPopup
      v-if="selection"
      :selection-text="selection.text"
      :rect="selection.rect"
      :has-api-key="!!settings.apiKey"
      @expand="onExpand"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { TreeNode } from '@/types/tree'
import { useTreeStore } from '@/stores/treeStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useTextSelection } from '@/composables/useTextSelection'
import NodeToolbar from './NodeToolbar.vue'
import SelectionPopup from './SelectionPopup.vue'

const props = defineProps<{ node: TreeNode }>()
const store    = useTreeStore()
const settings = useSettingsStore()
const contentRef = ref<HTMLElement | null>(null)
const { selection } = useTextSelection(contentRef)

function openInlineInput() {
  store.activeInputParentId = props.node.id
}

function onExpand(question: string) {
  selection.value = null
  store.addQuestion(props.node.id, question)
}


</script>

<style scoped>
.a-node {
  background: #142d24;
  border: 1.5px solid #2ea87a;
  border-radius: 10px;
  padding: 12px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.875rem;
  position: relative;
}
.node-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.label {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #4eca9a;
}
.content {
  color: #e2e4f0;
  line-height: 1.5;
  word-break: break-word;
  overflow-wrap: break-word;
  user-select: text;
}
.btn-branch {
  background: none;
  border: 1px solid #2ea87a;
  border-radius: 5px;
  color: #4eca9a;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 2px 8px;
  transition: background 0.15s;
}
.btn-branch:hover:not(:disabled) { background: rgba(46, 168, 122, 0.15); }
.btn-branch:disabled { opacity: 0.4; cursor: not-allowed; }
</style>
