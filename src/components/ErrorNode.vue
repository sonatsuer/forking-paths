<template>
  <div class="error-node">
    <div class="error-header">
      <span class="error-icon">⚠</span>
      <span class="error-label">Error</span>
    </div>
    <p class="error-message">{{ node.content }}</p>
    <div class="error-footer">
      <button class="remove-btn" @click="remove">Remove</button>
      <button class="retry-btn" @click="retry">Retry</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTreeStore } from '@/stores/treeStore'
import type { TreeNode } from '@/types/tree'

const props = defineProps<{ node: TreeNode }>()
const store = useTreeStore()

// Remove both the error node and its parent question — a question
// without an answer has no meaning in the tree.
function remove() {
  if (props.node.parentId) {
    store.pruneNode(props.node.parentId)
  }
}

function retry() {
  if (props.node.parentId) {
    store.retryQuestion(props.node.parentId)
  }
}
</script>

<style scoped>
.error-node {
  width: 100%;
  background: #1e1318;
  border: 1px solid #7c2d3a;
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-sizing: border-box;
}
.error-header {
  display: flex;
  align-items: center;
  gap: 6px;
}
.error-icon {
  color: #f87171;
  font-size: 0.9rem;
  line-height: 1;
}
.error-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #f87171;
}
.error-message {
  margin: 0;
  font-size: 0.84rem;
  color: #e2a0a8;
  line-height: 1.5;
}
.error-footer {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}
.remove-btn, .retry-btn {
  border-radius: 6px;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.75rem;
  padding: 4px 12px;
  transition: background 0.15s, border-color 0.15s;
}
.remove-btn {
  background: #2d1219;
  border: 1px solid #7c2d3a;
  color: #f87171;
}
.remove-btn:hover {
  background: #3d1520;
  border-color: #f87171;
}
.retry-btn {
  background: #1a1d27;
  border: 1px solid #4f6ef7;
  color: #7b9bff;
}
.retry-btn:hover {
  background: #1e2235;
  border-color: #7b9bff;
}
</style>
