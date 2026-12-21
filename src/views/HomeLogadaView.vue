<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { buildPublicProfileUrl } from '@/helper/publicUrl'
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

const compartilhou = ref(localStorage.getItem('onboarding_compartilhou') === '1')
const onboardingConcluido = ref(localStorage.getItem('onboarding_concluido') === '1')

const feitos = computed(() =>
  (totalLinks.value >= 1 ? 1 : 0) +
  (publicLinks.value >= 1 ? 1 : 0) +
  (compartilhou.value ? 1 : 0)
)

const publicProfileUrl = computed(() => buildPublicProfileUrl(nick.value))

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

function concluirOnboarding(): void {
  onboardingConcluido.value = true
  localStorage.setItem('onboarding_concluido', '1')
}

function ocultarChecklist(): void {
  concluirOnboarding()
}

function compartilharPerfil(): void {
  copyPublicUrl()
  localStorage.setItem('onboarding_compartilhou', '1')
  compartilhou.value = true
}

watch(feitos, value => {
  if (value === 3) {
    concluirOnboarding()
  }
})
</script>

<template>
  <div class="home-logada">
    <p class="home-logada__greeting">
      <template v-if="totalLinks === 0">
        Olá, <strong>@{{ nick }}</strong>! Bem-vindo à Central de Links. Comece por aqui:
      </template>
      <template v-else>
        Olá, <strong>@{{ nick }}</strong>! Bem-vindo de volta à Central de Links.
      </template>
    </p>

    <div v-if="error" class="home-logada__error">
      <span class="error">{{ error }}</span>
      <button class="btn-outline" @click="loadData">Tentar de novo</button>
    </div>

    <div v-if="!onboardingConcluido" class="onboarding">
      <div class="onboarding__header">
        <div>
          <h3 class="onboarding__title">Primeiros passos</h3>
          <p class="onboarding__subtitle">
            Complete para aproveitar tudo da Central de Links.
          </p>
        </div>
        <button class="onboarding__hide" @click="ocultarChecklist">Ocultar</button>
      </div>

      <p class="onboarding__progress">{{ feitos }} de 3 concluídos</p>

      <ul class="onboarding__list">
        <li
          class="onboarding__step"
          :class="{ 'onboarding__step--done': totalLinks >= 1 }"
        >
          <svg
            v-if="totalLinks >= 1"
            class="onboarding__mark"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="9" fill="var(--color-primary)" />
            <path
              d="M6 10.4l2.6 2.6L14 7.6"
              fill="none"
              stroke="#fff"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <svg
            v-else
            class="onboarding__mark"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <circle
              cx="10"
              cy="10"
              r="8.5"
              fill="none"
              stroke="var(--color-primary)"
              stroke-width="2"
            />
          </svg>
          <span class="onboarding__step-title">Crie seu primeiro link</span>
          <RouterLink
            v-if="totalLinks < 1"
            to="/link"
            class="onboarding__action"
          >
            Criar link
          </RouterLink>
        </li>

        <li
          class="onboarding__step"
          :class="{ 'onboarding__step--done': publicLinks >= 1 }"
        >
          <svg
            v-if="publicLinks >= 1"
            class="onboarding__mark"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="9" fill="var(--color-primary)" />
            <path
              d="M6 10.4l2.6 2.6L14 7.6"
              fill="none"
              stroke="#fff"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <svg
            v-else
            class="onboarding__mark"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <circle
              cx="10"
              cy="10"
              r="8.5"
              fill="none"
              stroke="var(--color-primary)"
              stroke-width="2"
            />
          </svg>
          <span class="onboarding__step-title">Deixe um link público</span>
          <RouterLink
            v-if="publicLinks < 1"
            to="/links"
            class="onboarding__action"
          >
            Meus links
          </RouterLink>
        </li>

        <li
          class="onboarding__step"
          :class="{ 'onboarding__step--done': compartilhou }"
        >
          <svg
            v-if="compartilhou"
            class="onboarding__mark"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="9" fill="var(--color-primary)" />
            <path
              d="M6 10.4l2.6 2.6L14 7.6"
              fill="none"
              stroke="#fff"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <svg
            v-else
            class="onboarding__mark"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <circle
              cx="10"
              cy="10"
              r="8.5"
              fill="none"
              stroke="var(--color-primary)"
              stroke-width="2"
            />
          </svg>
          <span class="onboarding__step-title">Compartilhe seu perfil</span>
          <button
            v-if="!compartilhou"
            class="onboarding__action"
            @click="compartilharPerfil"
          >
            Copiar link público
          </button>
        </li>
      </ul>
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

    <div class="home-logada__extensao">
      <div class="extensao-card">
        <div class="extensao-card__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <rect
              x="2"
              y="4"
              width="20"
              height="16"
              rx="2.5"
              stroke="currentColor"
              stroke-width="1.8"
            />
            <path d="M2 8h20" stroke="currentColor" stroke-width="1.8" />
            <path
              d="M12 11v6M9 14h6"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </div>
        <div class="extensao-card__body">
          <h3 class="extensao-card__title">Salve páginas em um clique</h3>
          <p class="extensao-card__text">
            Instale a extensão do navegador e adicione a página atual à sua
            Central sem abrir o site.
          </p>
        </div>
        <RouterLink to="/extensao" class="extensao-card__cta">
          Ver extensão
        </RouterLink>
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

.home-logada__extensao {
  margin-bottom: var(--space-xl);
}

.extensao-card {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  background: var(--color-primary-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  flex-wrap: wrap;
}

.extensao-card__icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  color: var(--color-primary);
}

.extensao-card__icon svg {
  width: 100%;
  height: 100%;
}

.extensao-card__body {
  flex: 1;
  min-width: 200px;
}

.extensao-card__title {
  font-size: var(--font-body);
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: var(--space-xs);
}

.extensao-card__text {
  font-size: var(--font-body-sm);
  color: var(--color-text-secondary);
}

.extensao-card__cta {
  display: inline-flex;
  align-items: center;
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
  font-size: var(--font-body-sm);
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.2s;
}

.extensao-card__cta:hover {
  background: var(--color-primary-hover);
  color: #fff;
}

.onboarding {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  margin-bottom: var(--space-xl);
}

.onboarding__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
}

.onboarding__title {
  font-size: var(--font-section);
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: var(--space-xs);
}

.onboarding__subtitle {
  font-size: var(--font-body-sm);
  color: var(--color-text-secondary);
}

.onboarding__hide {
  background: none;
  border: none;
  padding: var(--space-xs) var(--space-sm);
  min-height: 40px;
  color: var(--color-text-secondary);
  font-size: var(--font-small);
  cursor: pointer;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.onboarding__hide:hover {
  color: var(--color-text);
}

.onboarding__progress {
  font-size: var(--font-small);
  font-weight: 600;
  color: var(--color-primary);
  margin-top: var(--space-md);
  margin-bottom: var(--space-sm);
}

.onboarding__list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.onboarding__step {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  min-height: 40px;
}

.onboarding__mark {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.onboarding__step-title {
  flex: 1;
  font-size: var(--font-body-sm);
  color: var(--color-text);
}

.onboarding__step--done .onboarding__step-title {
  text-decoration: line-through;
  opacity: 0.6;
}

.onboarding__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: var(--space-xs) var(--space-md);
  background: var(--color-surface);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-sm);
  color: var(--color-primary);
  font-size: var(--font-small);
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  flex-shrink: 0;
}

.onboarding__action:hover {
  background: var(--color-primary);
  color: #fff;
}
</style>
