<template>
  <path
    :d="path"
    fill="none"
    stroke="#3d4266"
    stroke-width="1.5"
    class="tree-edge"
  />
</template>

<script setup lang="ts">
defineProps<{ path: string }>()
</script>

<style scoped>
</style>
