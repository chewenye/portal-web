<template>
  <div :class="$style.container">
    <router-view />
  </div>
</template>

<script setup lang="ts">
</script>

<style module lang="scss">
.container {
  width: 100%;
  height: 100%;
  padding: var(--spacing-md);
  background-color: var(--bg-secondary);
}
</style>
