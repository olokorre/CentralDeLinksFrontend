<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter, RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import http from '@/http'
import UserService from '@/service/UserService'
import centralMeme from '@/assets/central-meme.jpg'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const userService = new UserService(http)
const nick = ref(authStore.nick ?? '')
const showMeme = ref(false)

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    inicio: 'Inicio',
    gridLinks: 'Meus links',
    feed: 'Feed',
    pessoas: 'Pessoas',
    profile: 'Perfil',
    editProfile: 'Meu perfil',
    configuracoes: 'Configuracoes',
  }
  return titles[String(route.name)] ?? 'Central de Links'
})

onMounted(async () => {
  if (!nick.value && authStore.token) {
    try {
      const user = await userService.me()
      nick.value = user.nick
      authStore.setNick(user.nick)
    } catch {
      /* 401 handled by http interceptor */
    }
  }
})

function logout() {
  authStore.clearToken()
  router.push('/login')
}

function handleSearch(e: Event) {
  const target = e.target as HTMLInputElement
  const q = target.value.trim()
  if (q) {
    router.push({ name: 'pessoas', query: { q } })
  }
}
</script>

<template>
  <div class="app-layout">
    <aside class="sidebar">
      <div class="sidebar__header">
        <h2 class="sidebar__logo">Central de Links</h2>
      </div>

      <nav class="sidebar__nav">
        <RouterLink to="/inicio" class="sidebar__link">
          <span class="sidebar__link-icon">🏠</span>
          Inicio
        </RouterLink>
        <RouterLink to="/links" class="sidebar__link">
          <span class="sidebar__link-icon">🔗</span>
          Meus links
        </RouterLink>
        <RouterLink to="/feed" class="sidebar__link">
          <span class="sidebar__link-icon">📰</span>
          Feed
        </RouterLink>
        <RouterLink to="/pessoas" class="sidebar__link">
          <span class="sidebar__link-icon">👥</span>
          Pessoas
        </RouterLink>
        <RouterLink to="/perfil" class="sidebar__link">
          <span class="sidebar__link-icon">👤</span>
          Meu perfil
        </RouterLink>
        <RouterLink to="/configuracoes" class="sidebar__link">
          <span class="sidebar__link-icon">⚙️</span>
          Configuracoes
        </RouterLink>
      </nav>

      <div class="sidebar__footer">
        <span class="sidebar__nick">@{{ nick }}</span>
        <button class="sidebar__logout" @click="logout">Sair</button>
        <button
          class="sidebar__egg"
          type="button"
          title="Nao clique aqui"
          aria-label="Easter egg"
          @click="showMeme = true"
        >
          ·
        </button>
      </div>
    </aside>

    <div class="mobile-bottom-bar">
      <RouterLink to="/inicio" class="bottom-bar__link" title="Inicio">
        <span>🏠</span>
      </RouterLink>
      <RouterLink to="/links" class="bottom-bar__link" title="Links">
        <span>🔗</span>
      </RouterLink>
      <RouterLink to="/feed" class="bottom-bar__link" title="Feed">
        <span>📰</span>
      </RouterLink>
      <RouterLink to="/pessoas" class="bottom-bar__link" title="Pessoas">
        <span>👥</span>
      </RouterLink>
      <RouterLink to="/perfil" class="bottom-bar__link" title="Perfil">
        <span>👤</span>
      </RouterLink>
    </div>

    <div class="main-area">
      <header class="topbar">
        <h1 class="topbar__title">{{ pageTitle }}</h1>
        <div class="topbar__right">
          <input
            class="topbar__search"
            type="text"
            placeholder="Buscar pessoas..."
            @keyup.enter="handleSearch"
          />
          <RouterLink
            to="/perfil"
            class="topbar__avatar"
          >
            <span class="topbar__avatar-nick">@{{ nick }}</span>
          </RouterLink>
        </div>
      </header>

      <main class="content">
        <RouterView />
      </main>
    </div>

    <div
      v-if="showMeme"
      class="meme-overlay"
      @click.self="showMeme = false"
    >
      <div class="meme-modal">
        <img
          :src="centralMeme"
          alt="Central de Links easter egg"
          class="meme-modal__img"
        />
        <button class="meme-modal__close" @click="showMeme = false">
          Fechar
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: var(--sidebar-width);
  height: 100vh;
  background: var(--color-sidebar-bg);
  color: var(--color-sidebar-text);
  display: flex;
  flex-direction: column;
  z-index: 100;
}

.sidebar__header {
  padding: var(--space-lg) var(--space-md);
  border-bottom: 1px solid hsla(0, 0%, 100%, 0.1);
}

.sidebar__logo {
  font-size: var(--font-section);
  font-weight: 700;
  color: #fff;
}

.sidebar__nav {
  flex: 1;
  padding: var(--space-md) 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar__link {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 10px var(--space-md);
  color: var(--color-sidebar-text);
  font-size: var(--font-body-sm);
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
  border-left: 3px solid transparent;
}

.sidebar__link:hover {
  background: var(--color-sidebar-hover);
  color: #fff;
}

.sidebar__link.router-link-active,
.sidebar__link.router-link-exact-active {
  background: var(--color-sidebar-hover);
  color: var(--color-sidebar-active);
  border-left-color: var(--color-sidebar-active);
}

.sidebar__link-icon {
  font-size: 18px;
  width: 24px;
  text-align: center;
}

.sidebar__footer {
  padding: var(--space-md);
  border-top: 1px solid hsla(0, 0%, 100%, 0.1);
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.sidebar__nick {
  font-size: var(--font-small);
  opacity: 0.8;
}

.sidebar__logout {
  background: transparent;
  border: 1px solid hsla(0, 0%, 100%, 0.2);
  color: var(--color-sidebar-text);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: var(--font-small);
  min-height: 40px;
}

.sidebar__logout:hover {
  background: hsla(0, 0%, 100%, 0.1);
  color: #fff;
}

.sidebar__egg {
  background: transparent;
  border: none;
  color: var(--color-sidebar-text);
  align-self: center;
  min-width: 40px;
  min-height: 40px;
  font-size: var(--font-body);
  line-height: 1;
  opacity: 0.25;
  transition: opacity 0.2s;
}

.sidebar__egg:hover {
  opacity: 0.8;
}

.meme-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: var(--space-lg);
}

.meme-modal {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  max-width: 90vw;
}

.meme-modal__img {
  max-width: 100%;
  max-height: 70vh;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
}

.meme-modal__close {
  background: transparent;
  border: 1px solid hsla(0, 0%, 100%, 0.4);
  color: #fff;
  min-height: 40px;
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-sm);
}

.meme-modal__close:hover {
  background: hsla(0, 0%, 100%, 0.15);
}

.mobile-bottom-bar {
  display: none;
}

.main-area {
  margin-left: var(--sidebar-width);
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.topbar {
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

.topbar__title {
  font-size: var(--font-section);
  font-weight: 600;
  color: var(--color-text);
}

.topbar__right {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.topbar__search {
  min-height: 40px;
  font-size: var(--font-body-sm);
  padding: var(--space-xs) var(--space-sm);
  width: 200px;
}

.topbar__avatar {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  color: var(--color-text);
  text-decoration: none;
  font-size: var(--font-body-sm);
  font-weight: 500;
}

.topbar__avatar:hover {
  color: var(--color-primary);
}

.topbar__avatar-nick {
  white-space: nowrap;
}

.content {
  flex: 1;
  padding: var(--content-padding);
  max-width: var(--content-max-width);
  width: 100%;
  align-self: flex-start;
}

@media (max-width: 899px) {
  .sidebar {
    display: none;
  }

  .main-area {
    margin-left: 0;
    padding-bottom: 64px;
  }

  .topbar {
    padding: 0 var(--space-md);
  }

  .topbar__search {
    width: 140px;
  }

  .content {
    padding: var(--space-md);
  }

  .mobile-bottom-bar {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: var(--color-sidebar-bg);
    z-index: 100;
    justify-content: space-around;
    align-items: center;
  }

  .bottom-bar__link {
    color: var(--color-sidebar-text);
    font-size: 20px;
    text-decoration: none;
    padding: var(--space-sm);
    border-radius: var(--radius-sm);
    transition: background 0.2s;
  }

  .bottom-bar__link.router-link-active,
  .bottom-bar__link.router-link-exact-active {
    color: var(--color-sidebar-active);
  }
}
</style>