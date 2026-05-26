<template>
  <div class="toolbar">
    <slot />
    <button
      v-if="canPrune"
      class="btn-icon btn-prune"
      title="Remove branch"
      @click="$emit('prune')"
    >
      ✕
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ canPrune: boolean }>()
defineEmits<{ prune: [] }>()
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
}
.btn-icon {
  background: none;
  border: 1px solid transparent;
  border-radius: 5px;
  color: #5a5e78;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 2px 5px;
  line-height: 1;
  transition: color 0.15s, border-color 0.15s;
}
.btn-icon:hover { color: #e2e4f0; border-color: #3d4266; }
.btn-prune:hover { color: #e05c5c; border-color: #e05c5c; }
</style>
