<script setup lang="ts">
import http from '@/http';
import FeedService from '@/service/FeedService';
import Link from '@/domain/Link';
import EmptyState from '@/components/layout/EmptyState.vue';
import PageHeader from '@/components/layout/PageHeader.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const feedService = new FeedService(http);
const links = ref<Link[]>([]);
const inProgress = ref(false);
const error = ref('');

async function loadFeed(): Promise<void> {
  inProgress.value = true;
  error.value = '';
  try {
    links.value = await feedService.getFeed();
  } catch {
    error.value = 'Nao foi possivel carregar o feed. Tente novamente.';
  } finally {
    inProgress.value = false;
  }
}

function goToPeople() {
  router.push('/pessoas');
}

loadFeed();
</script>

<template>
  <div class="feed-view">
    <PageHeader
      title="Feed"
      description="Os links publicos de quem voce segue"
    />

    <span class="error" v-if="error && links.length">{{ error }}</span>

    <div v-if="inProgress && !links.length" class="feed-view__loading">
      Carregando...
    </div>

    <div v-else-if="error && !links.length">
      <EmptyState icon="⚠️" title="Nao foi possivel carregar" :message="error">
        <template #action>
          <button class="btn-primary" @click="loadFeed">Tentar de novo</button>
        </template>
      </EmptyState>
    </div>

    <div v-else-if="links.length" class="feed-view__cards">
      <div
        class="feed-card"
        v-for="(link, index) in links"
        :key="link.id"
      >
        <div class="feed-card__num">{{ index + 1 }}</div>
        <div class="feed-card__body">
          <p class="feed-card__desc">{{ link.description }}</p>
          <a
            :href="link.url"
            target="_blank"
            class="feed-card__url"
            :title="link.url"
          >
            {{ link.url }}
          </a>
        </div>
      </div>
    </div>

    <EmptyState
      v-else-if="!inProgress"
      icon="📰"
      title="Feed vazio"
      message="Siga pessoas para ver os links publicos delas aqui."
    >
      <template #action>
        <button class="btn-primary" @click="goToPeople">
          Encontrar pessoas
        </button>
      </template>
    </EmptyState>
  </div>
</template>

<style scoped>
.feed-view__loading {
  padding: var(--space-xl);
  text-align: center;
  color: var(--color-text-secondary);
}

.feed-view__cards {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.feed-card {
  display: flex;
  gap: var(--space-md);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.feed-card:hover {
  border-color: var(--color-border-hover);
  box-shadow: var(--shadow-sm);
}

.feed-card__num {
  font-size: var(--font-body-sm);
  font-weight: 700;
  color: var(--color-text-muted);
  min-width: 24px;
  text-align: center;
  line-height: 1.5;
}

.feed-card__body {
  flex: 1;
  min-width: 0;
}

.feed-card__desc {
  font-weight: 600;
  font-size: var(--font-body);
  color: var(--color-text);
  margin-bottom: var(--space-xs);
  line-height: 1.4;
}

.feed-card__url {
  font-size: var(--font-small);
  word-break: break-all;
  display: inline-block;
}
</style>
