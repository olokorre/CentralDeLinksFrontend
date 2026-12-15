<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1 class="auth-card__title">Acesse sua conta</h1>
      <p class="auth-card__subtitle">Informe suas credenciais</p>
      <LoginBox @login-completed="redirect" />
      <div class="auth-card__footer">
        <p>Ainda não tem conta? <RouterLink to="/register">Crie uma conta</RouterLink></p>
        <RouterLink to="/" class="auth-card__back">Voltar à página inicial</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import LoginBox from '@/components/auth/LoginBox.vue';
import router from '@/router';

function redirect(): void {
  router.push('/links');
}
</script>

<style scoped>
.auth-page {
  min-height: calc(100vh - var(--topbar-height));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  padding: var(--space-xl);
}

.auth-card__title {
  font-size: var(--font-title);
  font-weight: 700;
  color: var(--color-text);
  margin-bottom: var(--space-xs);
}

.auth-card__subtitle {
  font-size: var(--font-body);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-lg);
}

.auth-card__footer {
  margin-top: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  font-size: var(--font-body-sm);
  color: var(--color-text-secondary);
}

.auth-card__footer a {
  color: var(--color-primary);
  text-decoration: none;
  font-weight: 500;
}

.auth-card__footer a:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

.auth-card__back {
  font-size: var(--font-small);
}
</style>
