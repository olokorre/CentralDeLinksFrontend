<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import http from '@/http';
import UserService from '@/service/UserService';
import type DiscoverUser from '@/helper/DTOs/DiscoverUser';
import PageHeader from '@/components/layout/PageHeader.vue';
import EmptyState from '@/components/layout/EmptyState.vue';
import UserAvatar from '@/components/user/UserAvatar.vue';

const router = useRouter();
const userService = new UserService(http);
const users = ref<DiscoverUser[]>([]);
const inProgress = ref(false);
const error = ref('');
const following = ref<Record<string, boolean>>({});
const followInProgress = ref('');
const followError = ref('');

async function loadDiscover(): Promise<void> {
  inProgress.value = true;
  error.value = '';
  try {
    users.value = await userService.discover();
  } catch {
    error.value = 'Não foi possível carregar as pessoas. Tente novamente.';
  } finally {
    inProgress.value = false;
  }
}

async function loadFollowing(): Promise<void> {
  try {
    const nicks = await userService.following();
    const map: Record<string, boolean> = {};
    nicks.forEach((nick) => { map[nick] = true; });
    following.value = map;
  } catch {
    /* estado de seguir é secundário: falha silenciosa */
  }
}

async function toggleFollow(user: DiscoverUser): Promise<void> {
  if (followInProgress.value) return;
  followInProgress.value = user.nick;
  followError.value = '';
  try {
    if (following.value[user.nick]) {
      await userService.unfollow(user.nick);
      following.value[user.nick] = false;
    } else {
      await userService.follow(user.nick);
      following.value[user.nick] = true;
    }
  } catch {
    followError.value = 'Não foi possível atualizar quem você segue. Tente novamente.';
  } finally {
    followInProgress.value = '';
  }
}

function goToProfile(nick: string): void {
  router.push(`/u/${nick}`);
}

onMounted(() => {
  loadDiscover();
  loadFollowing();
});
</script>

<template>
  <section class="explorar-view">
    <PageHeader
      title="Explorar"
      description="Descubra pessoas e veja o que estão compartilhando"
    />

    <span class="error" v-if="followError">{{ followError }}</span>

    <div v-if="inProgress && !users.length" class="explorar-view__status">
      Carregando...
    </div>

    <div v-else-if="error && !users.length">
      <EmptyState icon="⚠️" title="Não foi possível carregar" :message="error">
        <template #action>
          <button class="btn-primary" @click="loadDiscover">Tentar de novo</button>
        </template>
      </EmptyState>
    </div>

    <div v-else-if="users.length" class="explorar-view__grid">
      <div
        v-for="user in users"
        :key="user.nick"
        class="discover-card"
        role="link"
        tabindex="0"
        @click="goToProfile(user.nick)"
        @keyup.enter="goToProfile(user.nick)"
      >
        <UserAvatar :nick="user.nick" :size="64" />
        <span class="discover-card__nick">@{{ user.nick }}</span>
        <p class="discover-card__bio" :class="{ 'discover-card__bio--empty': !user.bio }">
          {{ user.bio || 'Sem bio' }}
        </p>
        <span class="discover-card__count">{{ user.publicLinksCount }} link(s) público(s)</span>
        <button
          class="btn-outline discover-card__follow"
          :disabled="followInProgress === user.nick"
          @click.stop="toggleFollow(user)"
        >
          {{ following[user.nick] ? 'Seguindo' : 'Seguir' }}
        </button>
      </div>
    </div>

    <EmptyState
      v-else-if="!inProgress"
      icon="🧭"
      title="Nada para explorar ainda"
      message="Quando mais pessoas preencherem a bio e publicarem links, elas aparecerão aqui."
    />
  </section>
</template>

<style scoped>
.explorar-view {
  width: 100%;
  min-width: 0;
}

.explorar-view__status {
  padding: var(--space-xl);
  text-align: center;
  color: var(--color-text-secondary);
}

.explorar-view__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-md);
}

.discover-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--space-sm);
  min-width: 0;
  padding: var(--space-lg) var(--space-md);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.discover-card:hover {
  border-color: var(--color-border-hover);
  box-shadow: var(--shadow-sm);
}

.discover-card:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.discover-card__nick {
  font-weight: 600;
  color: var(--color-text);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.discover-card__bio {
  font-size: var(--font-small);
  color: var(--color-text-secondary);
  line-height: 1.4;
  width: 100%;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.discover-card__bio--empty {
  font-style: italic;
  color: var(--color-text-muted);
}

.discover-card__count {
  font-size: var(--font-small);
  color: var(--color-text-muted);
}

.discover-card__follow {
  margin-top: var(--space-xs);
  min-height: 40px;
}

@media (max-width: 480px) {
  .explorar-view__grid {
    grid-template-columns: 1fr;
  }
}
</style>
