<script setup lang="ts">
import http from '@/http';
import UserService from '@/service/UserService';
import type Link from '@/domain/Link';
import { ref, computed } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import EmptyState from '@/components/layout/EmptyState.vue';
import UserAvatar from '@/components/user/UserAvatar.vue';
import QRCode from 'qrcode';
import { buildPublicProfileUrl } from '@/helper/publicUrl';

const route = useRoute();
const router = useRouter();
const userService = new UserService(http);
const authStore = useAuthStore();

const nick = ref('');
const bio = ref('');
const links = ref<Link[]>([]);
const inProgress = ref(true);
const notFound = ref(false);
const followers = ref(0);
const following = ref(0);
const isFollowing = ref(false);
const followInProgress = ref(false);
const followError = ref('');
const theme = ref('default');
const brandRemoved = ref(false);
const badge = ref<'supporter' | 'founder' | null>(null);
const qrCustom = ref(false);
const qrDataUrl = ref('');

const themeClass = computed(() =>
  theme.value && theme.value !== 'default' ? `theme-${theme.value}` : ''
);

const publicUrl = computed(() => buildPublicProfileUrl(nick.value));

const myNick = ref<string | null>(authStore.nick);

const isOwner = computed(() => {
  if (!authStore.token || !myNick.value) return false;
  return myNick.value === nick.value;
});

function goToLinks(): void {
  router.push('/links');
}

async function loadMyNick(): Promise<void> {
  if (!authStore.token) return;
  if (authStore.nick) {
    myNick.value = authStore.nick;
    return;
  }
  try {
    const user = await userService.me();
    myNick.value = user.nick;
    authStore.setNick(user.nick);
  } catch {
    /* not auth */
  }
}

async function loadProfile(): Promise<void> {
  inProgress.value = true;
  notFound.value = false;
  try {
    const profile = await userService.getPublicProfile(
      String(route.params.nick)
    );
    nick.value = profile.nick;
    bio.value = profile.bio;
    links.value = profile.links;
    followers.value = profile.followers;
    following.value = profile.following;
    isFollowing.value = profile.isFollowing ?? false;
    theme.value = profile.theme ?? 'default';
    brandRemoved.value = profile.brandRemoved ?? false;
    badge.value = profile.badge ?? null;
    qrCustom.value = profile.qrCustom ?? false;
    if (qrCustom.value) {
      await generateQr();
    }
  } catch {
    notFound.value = true;
  } finally {
    inProgress.value = false;
  }
}

async function generateQr(): Promise<void> {
  try {
    qrDataUrl.value = await QRCode.toDataURL(publicUrl.value, { width: 240, margin: 1 });
  } catch {
    qrDataUrl.value = '';
  }
}

function downloadQr(): void {
  if (!qrDataUrl.value) return;
  const link = document.createElement('a');
  link.href = qrDataUrl.value;
  link.download = `qr-${nick.value}.png`;
  link.click();
}

loadMyNick();
loadProfile();

async function toggleFollow(): Promise<void> {
  if (followInProgress.value) return;
  followInProgress.value = true;
  followError.value = '';
  try {
    if (isFollowing.value) {
      await userService.unfollow(nick.value);
      followers.value--;
      isFollowing.value = false;
    } else {
      await userService.follow(nick.value);
      followers.value++;
      isFollowing.value = true;
    }
  } catch {
    followError.value =
      'Não foi possível atualizar quem você segue. Tente novamente.';
  } finally {
    followInProgress.value = false;
  }
}
</script>

<template>
  <div class="profile-page" :class="themeClass">
    <div v-if="inProgress" class="profile-page__loading">Carregando...</div>

    <div v-else-if="notFound" class="profile-page__not-found">
      <p class="profile-page__not-found-title">Perfil não encontrado</p>
      <p class="profile-page__not-found-text">
        O usuário @{{ route.params.nick }} não existe ou o link está
        incorreto.
      </p>
      <RouterLink to="/" class="profile-page__back-link"
        >Voltar para o início</RouterLink
      >
    </div>

    <template v-else>
      <div class="profile-card">
        <div class="profile-card__avatar">
          <UserAvatar :nick="nick" :size="72" />
        </div>
        <p class="profile-card__nick">
          @{{ nick }}
          <span
            v-if="badge"
            class="profile-card__badge"
            :class="`profile-card__badge--${badge}`"
          >
            ★ {{ badge === 'founder' ? 'Fundador' : 'Apoiador' }}
          </span>
        </p>
        <p v-if="bio" class="profile-card__bio">{{ bio }}</p>

        <div class="profile-card__meta">
          <span class="profile-card__count">
            {{ followers }}
            {{ followers === 1 ? 'seguidor' : 'seguidores' }}
          </span>
          <span class="profile-card__sep">&middot;</span>
          <span class="profile-card__count">{{ following }} seguindo</span>
        </div>

        <div class="profile-card__actions">
          <button
            v-if="isOwner"
            class="profile-card__btn profile-card__btn--outline"
          >
            <RouterLink to="/perfil" class="profile-card__btn-link"
              >Editar perfil</RouterLink
            >
          </button>
          <button
            v-else-if="authStore.token"
            class="profile-card__btn"
            :class="{
              'profile-card__btn--follow': !isFollowing,
              'profile-card__btn--unfollow': isFollowing,
            }"
            :disabled="followInProgress"
            @click="toggleFollow"
          >
            {{ isFollowing ? 'Deixar de seguir' : 'Seguir' }}
          </button>
          <RouterLink
            v-else
            to="/register"
            class="profile-card__btn profile-card__btn--follow profile-card__btn-link"
          >
            Criar conta para seguir
          </RouterLink>
          <span v-if="followError" class="profile-card__error">{{
            followError
          }}</span>
        </div>
      </div>

      <div v-if="links.length" class="profile-links">
        <a
          v-for="link in links"
          :key="link.id"
          :href="link.url"
          target="_blank"
          rel="noopener"
          class="profile-links__button"
        >
          {{ link.description }}
        </a>
      </div>
      <EmptyState
        v-else-if="isOwner"
        icon="🔗"
        title="Seu perfil público esta vazio"
        message="Marque links como públicos para que eles apareçam aqui."
      >
        <template #action>
          <button class="btn-primary" @click="goToLinks">Ir para Meus links</button>
        </template>
      </EmptyState>
      <EmptyState
        v-else
        icon="🔗"
        title="Nenhum link público ainda"
        message="Este perfil ainda não compartilhou nenhum link."
      />

      <div v-if="qrCustom" class="profile-qr">
        <h3 class="profile-qr__title">QR do seu perfil</h3>
        <img
          v-if="qrDataUrl"
          class="profile-qr__image"
          :src="qrDataUrl"
          alt="QR code do perfil"
        />
        <button
          v-if="qrDataUrl"
          class="profile-qr__download"
          @click="downloadQr"
        >
          Baixar QR
        </button>
      </div>

      <footer v-if="!brandRemoved" class="profile-footer">
        <RouterLink to="/" class="profile-footer__link">
          Feito com Central de Links
        </RouterLink>
        <RouterLink
          v-if="!isOwner"
          to="/register"
          class="profile-footer__cta"
        >
          Crie a sua página de links
        </RouterLink>
      </footer>
    </template>
  </div>
</template>

<style scoped>
.profile-page {
  color: var(--color-text);
  max-width: 560px;
  margin: 0 auto;
  padding: var(--space-lg) var(--content-padding);
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 80vh;
  background: var(--color-bg);
}

.theme-aurora {
  --color-primary: #db2777;
  --color-primary-hover: #be185d;
  --color-primary-bg: rgba(219, 39, 119, 0.12);
  --color-bg: #fdf2f8;
  --color-surface: #ffffff;
  --color-text: #1a1a1a;
  --color-text-secondary: #5b5b66;
  --color-border: #f5d0e0;
}

.theme-oceano {
  --color-primary: #0369a1;
  --color-primary-hover: #075985;
  --color-primary-bg: rgba(3, 105, 161, 0.12);
  --color-bg: #f2f8fc;
  --color-surface: #ffffff;
  --color-text: #1a1a1a;
  --color-text-secondary: #52616b;
  --color-border: #d6e4ef;
}

.theme-grafite {
  --color-primary: #94a3b8;
  --color-primary-hover: #cbd5e1;
  --color-primary-bg: rgba(148, 163, 184, 0.15);
  --color-bg: #16181d;
  --color-surface: #1f2229;
  --color-text: #e6e8ec;
  --color-text-secondary: #a8adb8;
  --color-text-muted: #8b909c;
  --color-border: #333842;
}

.profile-card__badge {
  display: inline-block;
  margin-left: var(--space-xs);
  padding: 2px var(--space-sm);
  border-radius: var(--radius-lg);
  font-size: var(--font-small);
  font-weight: 600;
  vertical-align: middle;
}

.profile-card__badge--founder {
  color: #b45309;
  background: rgba(245, 158, 11, 0.18);
  border: 1px solid rgba(245, 158, 11, 0.5);
}

.profile-card__badge--supporter {
  color: var(--color-primary);
  background: var(--color-primary-bg);
  border: 1px solid var(--color-primary);
}

.profile-qr {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-lg);
  padding: var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.profile-qr__title {
  font-size: var(--font-section);
  font-weight: 600;
}

.profile-qr__image {
  width: 200px;
  height: 200px;
  max-width: 100%;
  border-radius: var(--radius-sm);
}

.profile-qr__download {
  min-height: 40px;
  padding: 0 var(--space-md);
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  font-weight: 600;
}

.profile-qr__download:hover {
  background: var(--color-primary-hover);
}

.profile-page__loading {
  color: var(--color-text-secondary);
  padding: var(--space-xl) 0;
}

.profile-page__not-found {
  text-align: center;
  padding: var(--space-xl) 0;
}

.profile-page__not-found-title {
  font-size: var(--font-title);
  font-weight: 600;
  margin-bottom: var(--space-sm);
}

.profile-page__not-found-text {
  color: var(--color-text-secondary);
  margin-bottom: var(--space-md);
}

.profile-page__back-link {
  color: var(--color-primary);
  font-weight: 500;
}

.profile-card {
  text-align: center;
  padding: var(--space-lg) 0;
  width: 100%;
}

.profile-card__avatar {
  display: flex;
  justify-content: center;
  margin-bottom: var(--space-md);
}

.profile-card__nick {
  font-size: var(--font-title);
  font-weight: 600;
  margin-bottom: var(--space-xs);
}

.profile-card__bio {
  color: var(--color-text-secondary);
  font-size: var(--font-body-sm);
  margin-bottom: var(--space-sm);
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.profile-card__meta {
  display: flex;
  justify-content: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-md);
  font-size: var(--font-small);
  color: var(--color-text-muted);
}

.profile-card__sep {
  color: var(--color-border);
}

.profile-card__actions {
  margin-bottom: var(--space-sm);
}

.profile-card__btn {
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: var(--font-body-sm);
  cursor: pointer;
  border: none;
}

.profile-card__btn--follow {
  background: var(--color-primary);
  color: #fff;
}

.profile-card__btn--follow:hover {
  background: var(--color-primary-hover);
}

.profile-card__btn--unfollow {
  background: transparent;
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.profile-card__btn--unfollow:hover {
  border-color: #e53935;
  color: #e53935;
}

.profile-card__btn--outline {
  background: transparent;
  border: 1px solid var(--color-border);
}

.profile-card__btn--outline:hover {
  border-color: var(--color-primary);
}

.profile-card__btn-link {
  display: inline-block;
  color: inherit;
  text-decoration: none;
}

.profile-card__error {
  display: block;
  color: #e53935;
  font-size: var(--font-small);
  margin-top: var(--space-xs);
}

.profile-links {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  padding: 0;
}

.profile-links__button {
  display: block;
  width: 100%;
  padding: var(--space-md);
  background: var(--color-surface);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-weight: 600;
  font-size: var(--font-body);
  text-align: center;
  text-decoration: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.profile-links__button:hover {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-sm);
  color: var(--color-primary);
}

.profile-footer {
  margin-top: auto;
  padding: var(--space-lg) 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
}

.profile-footer__link {
  font-size: var(--font-small);
  color: var(--color-text-muted);
  text-decoration: none;
}

.profile-footer__link:hover {
  color: var(--color-primary);
}

.profile-footer__cta {
  font-size: var(--font-body-sm);
  font-weight: 600;
  color: var(--color-primary);
  text-decoration: none;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-md);
  transition: background 0.2s;
}

.profile-footer__cta:hover {
  background: var(--color-primary-bg);
}
</style>