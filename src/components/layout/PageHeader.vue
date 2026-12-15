<script setup lang="ts">
defineProps<{
  title?: string
  description?: string
}>()
</script>

<template>
  <div class="page-header">
    <h1 v-if="title" class="page-header__title">{{ title }}</h1>
    <p v-if="description" class="page-header__description">{{ description }}</p>
  </div>
</template>

<style scoped>
.page-header {
  margin-bottom: var(--space-lg);
}

.page-header__title {
  font-size: var(--font-title);
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.3;
}

.page-header__description {
  font-size: var(--font-body);
  color: var(--color-text-secondary);
  margin-top: var(--space-xs);
}
</style>