<script setup lang="ts">
import http from "@/http";
import UserService from "@/service/UserService";
import { AxiosError } from "axios";
import { ref } from "vue";

const emit = defineEmits(['user-created']);
const nick = ref('');
const password = ref('');
const coPassword = ref('');
const inProgress = ref(false);
const error = ref(false);
const message = ref('');

async function submitHandler(event: Event): Promise<void> {
    event.preventDefault();
    inProgress.value = true;
    error.value = false;
    const userService = new UserService(http);
    try {
        await userService.register({
            nick: nick.value,
            password: password.value,
            coPassword: coPassword.value
        });
        emit('user-created');
    } catch (e) {
        inProgress.value = false;
        error.value = true;
        if (e instanceof AxiosError) {
            message.value = e.response?.data.error ?? 'Falha ao criar a conta. Tente novamente.';
        } else if (e instanceof Error) {
            message.value = e.message;
        }
    }
}
</script>

<template>
    <form @submit="submitHandler">
        <div class="form-box">
            <label for="nick">Nome de usuário</label>
            <input type="text" name="nick" id="nick"
                placeholder="joao" v-model="nick" required
                minlength="3" :aria-invalid="error ? 'true' : 'false'"
                :aria-describedby="error ? 'register-error' : undefined"
                v-bind:disabled="inProgress" v-bind:class="{ error: error }">
            <label for="password">Senha</label>
            <input type="password" name="password" id="password" autocomplete="new-password"
                placeholder="******" v-model="password" required
                minlength="6" :aria-invalid="error ? 'true' : 'false'"
                :aria-describedby="error ? 'register-error' : undefined"
                v-bind:disabled="inProgress" v-bind:class="{ error: error }">
            <label for="co-password">Confirme a Senha</label>
            <input type="password" name="co-password"
                id="co-password" autocomplete="new-password" placeholder="******"
                v-model="coPassword" required minlength="6"
                :aria-invalid="error ? 'true' : 'false'"
                :aria-describedby="error ? 'register-error' : undefined"
                v-bind:disabled="inProgress" v-bind:class="{ error: error }">
            <span class="error" id="register-error" role="alert" v-if="error">{{ message }}</span>
            <input type="submit" value="Criar" v-bind:disabled="inProgress">
        </div>
    </form>
</template>
<style scoped>
form {
  display: flex;
  flex-direction: column;
}

.form-box {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.form-box label {
  font-size: var(--font-body-sm);
  font-weight: 500;
  color: var(--color-text);
  margin-top: var(--space-xs);
}

.form-box input:not([type='submit']) {
  width: 100%;
  min-height: 44px;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--font-body);
  box-sizing: border-box;
}

.form-box input:focus-visible {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px var(--color-primary-bg);
}

.form-box input[type='submit'] {
  width: 100%;
  min-height: 44px;
  margin-top: var(--space-md);
  border: none;
  border-radius: var(--radius-sm);
  background: var(--color-primary);
  color: #fff;
  font-size: var(--font-body);
  font-weight: 600;
  cursor: pointer;
}

.form-box input[type='submit']:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.form-box input[type='submit']:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
