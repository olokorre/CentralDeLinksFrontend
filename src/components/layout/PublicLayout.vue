<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>

<template>
  <div class="public-layout">
    <header class="public-topbar">
      <RouterLink to="/" class="public-topbar__logo">
        Central de Links
      </RouterLink>
      <nav v-if="!authStore.token" class="public-topbar__nav">
        <RouterLink to="/login" class="public-topbar__link">Entrar</RouterLink>
        <RouterLink to="/register" class="public-topbar__link public-topbar__link--primary">
          Criar conta
        </RouterLink>
      </nav>
    </header>
    <main class="public-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.public-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.public-topbar {
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--content-padding);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 50;
}

.public-topbar__logo {
  font-size: var(--font-section);
  font-weight: 700;
  color: var(--color-primary);
  text-decoration: none;
}

.public-topbar__nav {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.public-topbar__link {
  font-size: var(--font-body-sm);
  font-weight: 500;
  color: var(--color-text);
  text-decoration: none;
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-sm);
  transition: background 0.2s, color 0.2s;
}

.public-topbar__link:hover {
  background: var(--color-primary-bg);
  color: var(--color-primary);
}

.public-topbar__link--primary {
  background: var(--color-primary);
  color: #fff;
}

.public-topbar__link--primary:hover {
  background: var(--color-primary-hover);
  color: #fff;
}

.public-content {
  flex: 1;
}
</style>