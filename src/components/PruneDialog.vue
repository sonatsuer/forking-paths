<template>
  <Teleport to="body">
    <div class="overlay" @click.self="$emit('cancel')">
      <div class="dialog" role="dialog" aria-modal="true">
        <h3 class="dialog-title">
          {{ isRoot ? 'Reset conversation?' : 'Remove this branch?' }}
        </h3>
        <p class="dialog-body">
          {{
            isRoot
              ? 'This will remove everything and return you to the start. This cannot be undone.'
              : 'This will remove this question and all its answers and sub-branches. This cannot be undone.'
          }}
        </p>
        <div class="dialog-actions">
          <button class="btn-cancel" @click="$emit('cancel')">Cancel</button>
          <button class="btn-danger" @click="$emit('confirm')">
            {{ isRoot ? 'Reset' : 'Remove' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{ isRoot: boolean }>()
defineEmits<{ confirm: []; cancel: [] }>()
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(2px);
}
.dialog {
  background: #1a1d27;
  border: 1px solid #3d4266;
  border-radius: 12px;
  padding: 24px;
  max-width: 420px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0,0,0,0.5);
}
.dialog-title {
  margin: 0 0 12px;
  font-size: 1.1rem;
  color: #e2e4f0;
}
.dialog-body {
  margin: 0 0 20px;
  font-size: 0.9rem;
  color: #8b8fa8;
  line-height: 1.5;
}
.dialog-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
button {
  border: none;
  border-radius: 8px;
  padding: 8px 18px;
  font-size: 0.875rem;
  font-family: inherit;
  cursor: pointer;
  font-weight: 500;
}
.btn-cancel {
  background: #222536;
  color: #8b8fa8;
  border: 1px solid #3d4266;
}
.btn-cancel:hover { background: #2e3148; color: #e2e4f0; }
.btn-danger {
  background: #e05c5c;
  color: #fff;
}
.btn-danger:hover { background: #c94444; }
</style>
