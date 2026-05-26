<template>
  <Teleport to="body">
    <div class="overlay" @click.self="$emit('close')">
      <div class="dialog" role="dialog" aria-modal="true">
        <!-- Confirm overwrite -->
        <template v-if="mode === 'confirm-overwrite'">
          <h3 class="title">Replace current conversation?</h3>
          <p class="body">You have an active conversation. Importing will replace it. This cannot be undone.</p>
          <div class="actions">
            <button class="btn-cancel" @click="$emit('close')">Cancel</button>
            <button class="btn-danger" @click="$emit('confirm')">Import anyway</button>
          </div>
        </template>

        <!-- Success -->
        <template v-else-if="mode === 'success'">
          <h3 class="title success-title">✓ Imported successfully</h3>
          <p class="body">Loaded {{ message }}.</p>
          <div class="actions">
            <button class="btn-primary" @click="$emit('close')">Done</button>
          </div>
        </template>

        <!-- Error -->
        <template v-else>
          <h3 class="title error-title">Import failed</h3>
          <p class="body">{{ message }}</p>
          <div class="actions">
            <button class="btn-primary" @click="$emit('close')">OK</button>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{
  mode: 'confirm-overwrite' | 'success' | 'error'
  message?: string
}>()
defineEmits<{ close: []; confirm: [] }>()
</script>

<style scoped>
.overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex; align-items: center; justify-content: center;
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
.title { margin: 0 0 12px; font-size: 1.05rem; color: #e2e4f0; }
.success-title { color: #4eca9a; }
.error-title { color: #e05c5c; }
.body { margin: 0 0 20px; font-size: 0.875rem; color: #8b8fa8; line-height: 1.5; }
.actions { display: flex; gap: 10px; justify-content: flex-end; }
button {
  border: none; border-radius: 8px; padding: 8px 18px;
  font-size: 0.875rem; font-family: inherit; cursor: pointer; font-weight: 500;
}
.btn-cancel { background: #222536; color: #8b8fa8; border: 1px solid #3d4266; }
.btn-cancel:hover { background: #2e3148; color: #e2e4f0; }
.btn-danger { background: #e05c5c; color: #fff; }
.btn-danger:hover { background: #c94444; }
.btn-primary { background: #4f6ef7; color: #fff; }
.btn-primary:hover { background: #3d5ce0; }
</style>
