<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter, RouterView } from 'vue-router'
import SideIcon from '@/components/layout/SideIcon.vue'
import UserAvatar from '@/components/user/UserAvatar.vue'
import { useAuthStore } from '@/stores/auth'
import http from '@/http'
import UserService from '@/service/UserService'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const userService = new UserService(http)
const nick = ref(authStore.nick ?? '')

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    inicio: 'Início',
    gridLinks: 'Meus links',
    feed: 'Feed',
    pessoas: 'Pessoas',
    explorar: 'Explorar',
    loja: 'Loja',
    profile: 'Perfil público',
    editProfile: 'Meu perfil',
    configuracoes: 'Configurações',
    shareLink: 'Compartilhar',
    formLinks: 'Novo link',
    editLink: 'Editar link',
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
    <a href="#main" class="skip-link">Pular para o conteúdo</a>

    <aside class="sidebar">
      <div class="sidebar__header">
        <h2 class="sidebar__logo">Central de Links</h2>
      </div>

      <nav class="sidebar__nav" aria-label="Navegação principal">
        <RouterLink to="/inicio" class="sidebar__link">
          <SideIcon name="home" class="sidebar__link-icon" />
          Início
        </RouterLink>
        <RouterLink to="/links" class="sidebar__link">
          <SideIcon name="links" class="sidebar__link-icon" />
          Meus links
        </RouterLink>
        <RouterLink to="/feed" class="sidebar__link">
          <SideIcon name="feed" class="sidebar__link-icon" />
          Feed
        </RouterLink>
        <RouterLink to="/pessoas" class="sidebar__link">
          <SideIcon name="pessoas" class="sidebar__link-icon" />
          Pessoas
        </RouterLink>
        <RouterLink to="/explorar" class="sidebar__link">
          <SideIcon name="explorar" class="sidebar__link-icon" />
          Explorar
        </RouterLink>
        <RouterLink to="/loja" class="sidebar__link">
          <SideIcon name="loja" class="sidebar__link-icon" />
          Loja
        </RouterLink>
        <RouterLink to="/perfil" class="sidebar__link">
          <SideIcon name="perfil" class="sidebar__link-icon" />
          Meu perfil
        </RouterLink>
        <RouterLink to="/configuracoes" class="sidebar__link">
          <SideIcon name="configuracoes" class="sidebar__link-icon" />
          Configurações
        </RouterLink>
      </nav>

      <div class="sidebar__footer">
        <div class="sidebar__user">
          <UserAvatar :nick="nick" :size="40" />
          <span class="sidebar__nick">@{{ nick }}</span>
        </div>
        <button class="sidebar__logout" @click="logout">Sair</button>
      </div>
    </aside>

    <nav class="mobile-bottom-bar" aria-label="Navegação principal">
      <RouterLink to="/inicio" class="bottom-bar__link" aria-label="Início" title="Início">
        <SideIcon name="home" />
      </RouterLink>
      <RouterLink to="/links" class="bottom-bar__link" aria-label="Meus links" title="Links">
        <SideIcon name="links" />
      </RouterLink>
      <RouterLink to="/feed" class="bottom-bar__link" aria-label="Feed" title="Feed">
        <SideIcon name="feed" />
      </RouterLink>
      <RouterLink to="/pessoas" class="bottom-bar__link" aria-label="Pessoas" title="Pessoas">
        <SideIcon name="pessoas" />
      </RouterLink>
      <RouterLink to="/explorar" class="bottom-bar__link" aria-label="Explorar" title="Explorar">
        <SideIcon name="explorar" />
      </RouterLink>
      <RouterLink to="/loja" class="bottom-bar__link" aria-label="Loja" title="Loja">
        <SideIcon name="loja" />
      </RouterLink>
      <RouterLink to="/perfil" class="bottom-bar__link" aria-label="Meu perfil" title="Perfil">
        <SideIcon name="perfil" />
      </RouterLink>
    </nav>

    <div class="main-area">
      <header class="topbar">
        <h1 class="topbar__title">{{ pageTitle }}</h1>
        <div class="topbar__right">
          <div class="topbar__search-group">
            <SideIcon name="pessoas" class="topbar__search-icon" />
            <input
              class="topbar__search"
              type="text"
              placeholder="Buscar pessoas..."
              aria-label="Buscar pessoas"
              @keyup.enter="handleSearch"
            />
          </div>
          <RouterLink
            to="/perfil"
            class="topbar__avatar"
          >
            <UserAvatar :nick="nick" :size="32" />
            <span class="topbar__avatar-nick">@{{ nick }}</span>
          </RouterLink>
        </div>
      </header>

      <main id="main" class="content" tabindex="-1">
        <RouterView />
      </main>
    </div>

  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
}

.skip-link {
  position: absolute;
  left: -9999px;
  top: 0;
  z-index: 200;
  padding: var(--space-sm) var(--space-md);
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
  border-radius: var(--radius-sm);
  text-decoration: none;
}

.skip-link:focus {
  left: var(--space-sm);
  top: var(--space-sm);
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
  min-height: 0;
  overflow-y: auto;
  padding: var(--space-md) 0;
  display: flex;
  flex-direction: column;
  justify-content: safe center;
  gap: var(--space-xs);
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
  width: 24px;
  height: 24px;
}

.sidebar__footer {
  padding: var(--space-md);
  border-top: 1px solid hsla(0, 0%, 100%, 0.1);
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.sidebar__user {
  display: flex;
  align-items: center;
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

.mobile-bottom-bar {
  display: none;
}

.main-area {
  margin-left: var(--sidebar-width);
  flex: 1;
  min-width: 0;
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
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--font-section);
  font-weight: 600;
  color: var(--color-text);
}

.topbar__right {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-left: var(--space-lg);
  flex-shrink: 0;
}

.topbar__search-group {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  background: var(--color-bg-soft);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 0 var(--space-sm);
  min-height: 40px;
  width: 260px;
}

.topbar__search-icon {
  color: var(--color-text-muted);
}

.topbar__search {
  min-height: 38px;
  font-size: var(--font-body-sm);
  padding: 0;
  width: 100%;
  background: transparent;
  border: none;
  color: var(--color-text);
}

.topbar__search:focus-visible {
  outline: 2px solid var(--color-accent, #7c5cff);
  outline-offset: 2px;
}

.topbar__avatar {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  color: var(--color-text);
  text-decoration: none;
  font-size: var(--font-body-sm);
  font-weight: 500;
  padding: var(--space-xs) var(--space-sm);
  border-radius: var(--radius-md);
  transition: background 0.2s, color 0.2s;
}

.topbar__avatar:hover {
  background: var(--color-primary-bg);
  color: var(--color-primary);
}

.topbar__avatar-nick {
  white-space: nowrap;
}

.content {
  flex: 1;
  min-width: 0;
  padding: var(--content-padding);
  width: 100%;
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

  .topbar__search-group {
    width: 140px;
  }

  .topbar__avatar-nick {
    display: none;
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
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
  }

  .bottom-bar__link.router-link-active,
  .bottom-bar__link.router-link-exact-active {
    color: var(--color-sidebar-active);
  }
}
</style>