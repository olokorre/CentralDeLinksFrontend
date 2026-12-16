<script setup lang="ts">
import { ref } from 'vue';
import http from '@/http';
import UserService from '@/service/UserService';
import { useAuthStore } from '@/stores/auth';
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

const dadosMessage = ref('');
const dadosError = ref('');
const exportingData = ref(false);

async function exportarDados(): Promise<void> {
  dadosMessage.value = '';
  dadosError.value = '';
  exportingData.value = true;
  try {
    const blob = await userService.exportarDados();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'central-de-links-dados.json';
    link.click();
    URL.revokeObjectURL(url);
    dadosMessage.value = 'Dados exportados.';
  } catch {
    dadosError.value = 'Erro ao exportar dados.';
  } finally {
    exportingData.value = false;
  }
}

const showDeleteBlock = ref(false);
const deletePassword = ref('');
const deleteError = ref('');
const deleting = ref(false);

function revelarExclusao(): void {
  showDeleteBlock.value = true;
  deleteError.value = '';
}

function cancelarExclusao(): void {
  showDeleteBlock.value = false;
  deletePassword.value = '';
  deleteError.value = '';
}

async function confirmarExclusao(): Promise<void> {
  deleteError.value = '';
  if (!deletePassword.value) {
    deleteError.value = 'Digite sua senha.';
    return;
  }
  deleting.value = true;
  try {
    await userService.excluirConta(deletePassword.value);
    useAuthStore().clearToken();
    window.location.href = '/';
  } catch {
    deleteError.value = 'Senha incorreta.';
  } finally {
    deleting.value = false;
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
            :aria-invalid="passwordError ? 'true' : 'false'"
            :aria-describedby="passwordError ? 'password-error' : undefined"
          />
        </div>
        <div class="configuracoes__field">
          <label for="new-password">Nova senha</label>
          <input
            id="new-password"
            type="password"
            v-model="newPassword"
            autocomplete="new-password"
            :aria-invalid="passwordError ? 'true' : 'false'"
            :aria-describedby="passwordError ? 'password-error' : undefined"
          />
        </div>
        <div class="configuracoes__field">
          <label for="confirm-password">Confirmar nova senha</label>
          <input
            id="confirm-password"
            type="password"
            v-model="confirmPassword"
            autocomplete="new-password"
            :aria-invalid="passwordError ? 'true' : 'false'"
            :aria-describedby="passwordError ? 'password-error' : undefined"
          />
        </div>
        <button type="submit" :disabled="changingPassword">
          {{ changingPassword ? 'Alterando...' : 'Alterar senha' }}
        </button>
        <p v-if="passwordError" id="password-error" class="error" role="alert">{{ passwordError }}</p>
        <p v-if="passwordSuccess" class="success" role="status">{{ passwordSuccess }}</p>
      </form>
    </div>

    <div class="configuracoes__section">
      <h2>Seus dados</h2>
      <p class="configuracoes__section-desc">
        Baixe uma cópia dos dados da sua conta.
      </p>
      <button
        id="btn-exportar-dados"
        class="configuracoes__export-btn"
        type="button"
        :disabled="exportingData"
        @click="exportarDados"
      >
        {{ exportingData ? 'Exportando...' : 'Exportar meus dados' }}
      </button>
      <p v-if="dadosMessage" class="success" role="status">{{ dadosMessage }}</p>
      <p v-if="dadosError" id="dados-error" class="error" role="alert">{{ dadosError }}</p>
    </div>

    <div class="configuracoes__section configuracoes__danger-zone">
      <h2>Excluir conta</h2>
      <p class="configuracoes__danger-desc">
        Sua conta será anonimizada e você não poderá mais entrar. Seus links serão apagados e os recibos fiscais já emitidos permanecem guardados por obrigação legal.
      </p>
      <button
        class="configuracoes__delete-btn"
        id="btn-excluir-conta"
        type="button"
        @click="revelarExclusao"
      >
        Excluir minha conta
      </button>

      <div v-if="showDeleteBlock" class="configuracoes__delete-block">
        <input
          id="excluir-senha"
          type="password"
          v-model="deletePassword"
          placeholder="Digite sua senha"
          aria-label="Digite sua senha"
          autocomplete="current-password"
          :aria-invalid="deleteError ? 'true' : 'false'"
          :aria-describedby="deleteError ? 'delete-error' : undefined"
        />
        <div class="configuracoes__delete-actions">
          <button
            id="btn-confirmar-exclusao"
            type="button"
            :disabled="deleting"
            @click="confirmarExclusao"
          >
            {{ deleting ? 'Excluindo...' : 'Confirmar exclusão' }}
          </button>
          <button
            id="btn-cancelar-exclusao"
            type="button"
            @click="cancelarExclusao"
          >
            Cancelar
          </button>
        </div>
        <p v-if="deleteError" id="delete-error" class="error" role="alert">{{ deleteError }}</p>
      </div>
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

.configuracoes__export-btn {
  min-height: 40px;
  padding: 0 var(--space-md);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-primary);
  font-weight: 600;
  font-size: var(--font-body-sm);
  cursor: pointer;
}

.configuracoes__export-btn:hover {
  background: var(--color-primary-bg);
}

.configuracoes__export-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.configuracoes__delete-block {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin-top: var(--space-md);
  max-width: 360px;
}

.configuracoes__delete-block input {
  min-height: 40px;
  font-size: var(--font-body-sm);
  padding: var(--space-xs) var(--space-sm);
}

.configuracoes__delete-actions {
  display: flex;
  gap: var(--space-sm);
}

.configuracoes__delete-actions button {
  min-height: 40px;
  padding: 0 var(--space-md);
  border-radius: var(--radius-sm);
  font-weight: 600;
  cursor: pointer;
}

#btn-confirmar-exclusao {
  background: #e53935;
  color: #fff;
  border: none;
}

#btn-confirmar-exclusao:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

#btn-cancelar-exclusao {
  background: transparent;
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border, #ccc);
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
