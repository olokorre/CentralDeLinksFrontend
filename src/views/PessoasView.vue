<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import http from '@/http';
import UserService from '@/service/UserService';
import { useAuthStore } from '@/stores/auth';
import PageHeader from '@/components/layout/PageHeader.vue';
import EmptyState from '@/components/layout/EmptyState.vue';
import UserAvatar from '@/components/user/UserAvatar.vue';
import type User from '@/domain/User';

const route = useRoute();
const userService = new UserService(http);
const authStore = useAuthStore();
const query = ref('');
const results = ref<User[]>([]);
const inProgress = ref(false);
const searched = ref(false);
const error = ref('');
const followInProgress = ref('');
const following = ref<Record<string, boolean>>({});

async function doSearch(): Promise<void> {
  const term = query.value.trim();
  if (!term) return;
  inProgress.value = true;
  error.value = '';
  try {
    results.value = await userService.search(term);
    searched.value = true;
  } catch {
    error.value = 'Não foi possível buscar usuários. Tente novamente.';
  } finally {
    inProgress.value = false;
  }
}

function searchFromRoute(): void {
  const term = route.query.q;
  if (typeof term !== 'string') return;
  const trimmed = term.trim();
  if (!trimmed) return;
  query.value = trimmed;
  doSearch();
}

async function toggleFollow(user: User): Promise<void> {
  if (followInProgress.value) return;
  followInProgress.value = user.nick;
  error.value = '';
  try {
    if (following.value[user.nick]) {
      await userService.unfollow(user.nick);
      following.value[user.nick] = false;
    } else {
      await userService.follow(user.nick);
      following.value[user.nick] = true;
    }
  } catch {
    error.value = 'Não foi possível atualizar quem você segue. Tente novamente.';
  } finally {
    followInProgress.value = '';
  }
}

watch(() => route.query.q, searchFromRoute);
onMounted(searchFromRoute);
</script>

<template>
  <section class="pessoas-view">
    <PageHeader
      description="Encontre usuários pelo nome de usuário"
    />

    <form class="pessoas-view__form" @submit.prevent="doSearch">
      <label class="pessoas-view__label" for="pessoas-search">Nome de usuário</label>
      <div class="pessoas-view__search-row">
        <input
          id="pessoas-search"
          v-model="query"
          type="text"
          placeholder="joao"
          autocomplete="off"
        />
        <button class="btn-primary" type="submit" :disabled="inProgress">
          {{ inProgress ? 'Buscando...' : 'Buscar' }}
        </button>
      </div>
    </form>

    <span class="error" v-if="error && results.length">{{ error }}</span>

    <p v-if="inProgress && !results.length" class="pessoas-view__status">
      Buscando...
    </p>

    <div v-else-if="error && !results.length">
      <EmptyState
        icon="⚠️"
        title="Não foi possível buscar"
        :message="error"
      >
        <template #action>
          <button class="btn-primary" @click="doSearch">
            Tentar de novo
          </button>
        </template>
      </EmptyState>
    </div>

    <div v-else-if="results.length" class="pessoas-view__results">
      <div class="pessoas-view__result" v-for="user in results" :key="user.id">
        <UserAvatar :nick="user.nick" :size="32" />
        <RouterLink class="pessoas-view__nick" :to="`/u/${user.nick}`">
          @{{ user.nick }}
        </RouterLink>
        <button
          v-if="authStore.token"
          class="btn-outline pessoas-view__follow"
          :disabled="followInProgress === user.nick"
          @click="toggleFollow(user)"
        >
          {{ following[user.nick] ? 'Deixar de seguir' : 'Seguir' }}
        </button>
      </div>
    </div>

    <EmptyState
      v-else-if="searched && !inProgress"
      icon="🔍"
      title="Nenhum usuario encontrado"
      message="Tente buscar por outro nome de usuario."
    />
  </section>
</template>

<style scoped>
.pessoas-view__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  max-width: 420px;
  margin-bottom: var(--space-lg);
}

.pessoas-view__label {
  font-size: var(--font-small);
  font-weight: 600;
  color: var(--color-text-secondary);
}

.pessoas-view__search-row {
  display: flex;
  gap: var(--space-sm);
}

.pessoas-view__search-row input {
  flex: 1;
  min-width: 0;
}

.pessoas-view__results {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  max-width: 560px;
}

.pessoas-view__result {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-sm) var(--space-md);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.pessoas-view__nick {
  font-weight: 600;
}

.pessoas-view__follow {
  margin-left: auto;
  min-height: 40px;
}

.pessoas-view__status {
  color: var(--color-text-secondary);
}
</style>
