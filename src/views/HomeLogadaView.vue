<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import configuration from '@/configuration'
import http from '@/http'
import UserService from '@/service/UserService'
import LinkService from '@/service/LinkService'
import FeedService from '@/service/FeedService'
import SideIcon from '@/components/layout/SideIcon.vue'

const authStore = useAuthStore()
const userService = new UserService(http)
const linkService = new LinkService(http)
const feedService = new FeedService(http)

const nick = ref(authStore.nick ?? '')
const totalLinks = ref(0)
const publicLinks = ref(0)
const feedLinks = ref<{ description: string; url: string }[]>([])
const copyFeedback = ref(false)
const error = ref('')

const baseUrl = computed(() => {
  try {
    return new URL(configuration.baseUrl).origin
  } catch {
    return configuration.baseUrl
  }
})

const publicProfileUrl = computed(() => `${baseUrl.value}/u/${nick.value}`)

async function loadData(): Promise<void> {
  error.value = ''
  if (!nick.value && authStore.token) {
    try {
      const user = await userService.me()
      nick.value = user.nick
      authStore.setNick(user.nick)
    } catch {
      error.value = 'Não foi possível carregar seus dados.'
    }
  }
  try {
    const all = await linkService.getAll()
    totalLinks.value = all.length
    publicLinks.value = all.filter(l => l.isPublic).length
  } catch {
    error.value = 'Não foi possível carregar seus links.'
  }
  try {
    const feed = await feedService.getFeed()
    feedLinks.value = feed.slice(0, 3).map(l => ({
      description: l.description,
      url: l.url
    }))
  } catch {
    error.value = 'Não foi possível carregar o feed.'
  }
}

onMounted(loadData)

async function copyPublicUrl() {
  try {
    await navigator.clipboard.writeText(publicProfileUrl.value)
    copyFeedback.value = true
    setTimeout(() => { copyFeedback.value = false }, 2000)
  } catch {
    /* silent */
  }
}
</script>

<template>
  <div class="home-logada">
    <p class="home-logada__greeting">
      Olá, <strong>@{{ nick }}</strong>! Bem-vindo de volta à Central de Links.
    </p>

    <div v-if="error" class="home-logada__error">
      <span class="error">{{ error }}</span>
      <button class="btn-outline" @click="loadData">Tentar de novo</button>
    </div>

    <div class="home-logada__actions">
      <RouterLink to="/link" class="action-card">
        <SideIcon name="links" class="action-card__icon" />
        <span class="action-card__label">Novo link</span>
      </RouterLink>

      <RouterLink :to="`/u/${nick}`" class="action-card">
        <SideIcon name="perfil" class="action-card__icon" />
        <span class="action-card__label">Meu perfil</span>
      </RouterLink>

      <button class="action-card" @click="copyPublicUrl">
        <SideIcon name="copiar" class="action-card__icon" />
        <span class="action-card__label">Copiar URL pública</span>
      </button>
    </div>

    <p v-if="copyFeedback" class="home-logada__toast">
      URL pública copiada!
    </p>

    <div class="home-logada__summary">
      <div class="summary-card">
        <h3 class="summary-card__title">Links salvos</h3>
        <p class="summary-card__count">{{ totalLinks }}</p>
        <p class="summary-card__hint">
          {{ publicLinks }} público{{ publicLinks !== 1 ? 's' : '' }}
        </p>
      </div>
    </div>

    <div v-if="feedLinks.length" class="home-logada__feed">
      <h3 class="home-logada__feed-title">Últimos do feed</h3>
      <div
        class="feed-mini-card"
        v-for="(item, i) in feedLinks"
        :key="i"
      >
        <p class="feed-mini-card__desc">{{ item.description }}</p>
        <a
          :href="item.url"
          target="_blank"
          class="feed-mini-card__url"
        >
          {{ item.url }}
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-logada__greeting {
  font-size: var(--font-body);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-lg);
}

.home-logada__greeting strong {
  font-weight: 600;
  color: var(--color-text);
}

.home-logada__error {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
  flex-wrap: wrap;
}

.home-logada__actions {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  width: 100%;
  height: 100%;
  padding: var(--space-lg) var(--space-md);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  text-decoration: none;
  color: var(--color-text);
  cursor: pointer;
  font-size: var(--font-body-sm);
  transition: border-color 0.2s, box-shadow 0.2s;
  min-height: 120px;
}

.action-card:hover {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-md);
}

.action-card__icon { width: 24px; height: 24px; color: var(--color-primary); flex-shrink: 0; }

.action-card__label {
  font-weight: 500;
  text-align: center;
}

.home-logada__toast {
  background: var(--color-primary);
  color: #fff;
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-sm);
  display: inline-block;
  margin-bottom: var(--space-md);
  font-size: var(--font-small);
}

.home-logada__summary {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.summary-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
}

.summary-card__title {
  font-size: var(--font-body);
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: var(--space-sm);
}

.summary-card__count {
  font-size: 36px;
  font-weight: 700;
  color: var(--color-primary);
  line-height: 1;
  margin-bottom: var(--space-xs);
}

.summary-card__hint {
  font-size: var(--font-small);
  color: var(--color-text-muted);
}

.home-logada__feed-title {
  font-size: var(--font-section);
  font-weight: 600;
  margin-bottom: var(--space-md);
  color: var(--color-text);
}

.home-logada__feed {
  margin-top: var(--space-lg);
}

.feed-mini-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: var(--space-md);
  margin-bottom: var(--space-sm);
}

.feed-mini-card__desc {
  font-weight: 600;
  font-size: var(--font-body-sm);
  color: var(--color-text);
  margin-bottom: var(--space-xs);
}

.feed-mini-card__url {
  font-size: var(--font-small);
  word-break: break-all;
}
</style>
