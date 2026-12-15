<script setup lang="ts">
import { ref } from 'vue';
import http from '@/http';
import UserService from '@/service/UserService';
import PageHeader from '@/components/layout/PageHeader.vue';

const userService = new UserService(http);

const currentPassword = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const passwordError = ref('');
const passwordSuccess = ref('');
const changingPassword = ref(false);

function validatePasswords(): boolean {
  passwordError.value = '';
  passwordSuccess.value = '';
  if (!currentPassword.value) {
    passwordError.value = 'Digite a senha atual.';
    return false;
  }
  if (!newPassword.value) {
    passwordError.value = 'Digite a nova senha.';
    return false;
  }
  if (newPassword.value.length < 6) {
    passwordError.value = 'A nova senha deve ter ao menos 6 caracteres.';
    return false;
  }
  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = 'A nova senha e a confirmação não conferem.';
    return false;
  }
  return true;
}

async function changePassword(): Promise<void> {
  if (!validatePasswords()) return;
  changingPassword.value = true;
  try {
    await userService.changePassword(
      currentPassword.value,
      newPassword.value,
      confirmPassword.value
    );
    passwordSuccess.value = 'Senha alterada com sucesso.';
    currentPassword.value = '';
    newPassword.value = '';
    confirmPassword.value = '';
  } catch {
    passwordError.value = 'Erro ao alterar senha. Verifique a senha atual e tente novamente.';
  } finally {
    changingPassword.value = false;
  }
}
</script>

<template>
  <section class="configuracoes">
    <PageHeader
      description="Gerencie sua conta e sua segurança"
    />

    <div class="configuracoes__section">
      <h2>Loja</h2>
      <p class="configuracoes__section-desc">
        Compre temas, remova a marca e personalize seu perfil.
      </p>
      <RouterLink to="/loja" class="configuracoes__store-link">Ver loja</RouterLink>
    </div>

    <div class="configuracoes__section">
      <h2>Trocar senha</h2>
      <form @submit.prevent="changePassword" class="configuracoes__password-form">
        <div class="configuracoes__field">
          <label for="current-password">Senha atual</label>
          <input
            id="current-password"
            type="password"
            v-model="currentPassword"
            autocomplete="current-password"
          />
        </div>
        <div class="configuracoes__field">
          <label for="new-password">Nova senha</label>
          <input
            id="new-password"
            type="password"
            v-model="newPassword"
            autocomplete="new-password"
          />
        </div>
        <div class="configuracoes__field">
          <label for="confirm-password">Confirmar nova senha</label>
          <input
            id="confirm-password"
            type="password"
            v-model="confirmPassword"
            autocomplete="new-password"
          />
        </div>
        <button type="submit" :disabled="changingPassword">
          {{ changingPassword ? 'Alterando...' : 'Alterar senha' }}
        </button>
        <p v-if="passwordError" class="error">{{ passwordError }}</p>
        <p v-if="passwordSuccess" class="success">{{ passwordSuccess }}</p>
      </form>
    </div>

    <div class="configuracoes__section configuracoes__danger-zone">
      <h2>Excluir conta</h2>
      <p class="configuracoes__danger-desc">
        Excluir sua conta remove todos os dados. Esta ação não pode ser desfeita.
      </p>
      <button class="configuracoes__delete-btn" disabled>
        Excluir minha conta
        <span class="configuracoes__soon">Em breve</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.configuracoes {
  max-width: 500px;
}

.configuracoes__section {
  margin-bottom: var(--space-xl);
}

.configuracoes__section h2 {
  font-size: var(--font-section);
  font-weight: 600;
  margin-bottom: var(--space-md);
}

.configuracoes__section-desc {
  font-size: var(--font-small);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-md);
}

.configuracoes__store-link {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0 var(--space-md);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-sm);
  color: var(--color-primary);
  font-weight: 600;
  font-size: var(--font-body-sm);
}

.configuracoes__store-link:hover {
  background: var(--color-primary-bg);
}

.configuracoes__password-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  max-width: 360px;
}

.configuracoes__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.configuracoes__field label {
  font-size: var(--font-small);
  font-weight: 500;
}

.configuracoes__field input {
  min-height: 40px;
  font-size: var(--font-body-sm);
  padding: var(--space-xs) var(--space-sm);
}

.configuracoes__danger-zone {
  border: 1px solid #e53935;
  border-radius: var(--radius-md);
  padding: var(--space-md);
}

.configuracoes__danger-desc {
  font-size: var(--font-small);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-md);
}

.configuracoes__delete-btn {
  margin-top: var(--space-sm);
  background: #e53935;
  color: #fff;
  border: none;
  min-height: 40px;
  padding: 0 1rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-weight: 600;
}

.configuracoes__delete-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.configuracoes__soon {
  font-size: var(--font-small);
  font-weight: 400;
  opacity: 0.8;
}

.error {
  color: #e53935;
  font-size: var(--font-small);
}

.success {
  color: #43a047;
  font-size: var(--font-small);
}
</style>
