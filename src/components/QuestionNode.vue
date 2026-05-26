<template>
  <div class="q-node" :class="{ pending: isPending }">
    <div class="node-header">
      <span class="label">question</span>
      <NodeToolbar :can-prune="true" @prune="showPrune = true" />
    </div>

    <div class="content">{{ node.content }}</div>

    <div v-if="isPending" class="pending-indicator">
      <span class="dot" /><span class="dot" /><span class="dot" />
    </div>

    <PruneDialog
      v-if="showPrune"
      :is-root="isRootQuestion"
      @confirm="onPruneConfirm"
      @cancel="showPrune = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { TreeNode } from '@/types/tree'
import { useTreeStore } from '@/stores/treeStore'
import NodeToolbar from './NodeToolbar.vue'
import PruneDialog from './PruneDialog.vue'

const props = defineProps<{ node: TreeNode }>()
const store = useTreeStore()
const showPrune = ref(false)

const isPending = computed(() => store.isPending(props.node.id))
const isRootQuestion = computed(() => props.node.parentId === null)

function onPruneConfirm() {
  showPrune.value = false
  store.pruneNode(props.node.id)
}
</script>

<style scoped>
.q-node {
  background: #1c2240;
  border: 1.5px solid #4f6ef7;
  border-radius: 10px;
  padding: 12px;
  width: 300px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.875rem;
  user-select: none;
  box-sizing: border-box;
}
.q-node.pending { opacity: 0.8; }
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
  color: #7c94fa;
}
.content {
  color: #e2e4f0;
  line-height: 1.5;
  word-break: break-word;
  overflow-wrap: break-word;
}
.pending-indicator {
  display: flex;
  gap: 4px;
  align-items: center;
  padding: 2px 0;
}
.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #4f6ef7;
  animation: pulse 1.2s ease-in-out infinite;
}
.dot:nth-child(2) { animation-delay: 0.2s; }
.dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes pulse { 0%, 100% { opacity: 0.3 } 50% { opacity: 1 } }
</style>
