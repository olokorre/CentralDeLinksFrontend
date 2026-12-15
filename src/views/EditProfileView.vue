<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import http from '@/http';
import UserService from '@/service/UserService';
import { useAuthStore } from '@/stores/auth';
import PageHeader from '@/components/layout/PageHeader.vue';
import type PublicProfileData from '@/helper/DTOs/PublicProfileData';

const userService = new UserService(http);
const authStore = useAuthStore();
const inProgress = ref(true);
const savingBio = ref(false);
const profile = ref<PublicProfileData | null>(null);
const bioDraft = ref('');
const nick = ref('');
const error = ref('');
const copied = ref(false);

const publicUrl = computed(() => `${window.location.origin}/u/${nick.value}`);

async function load(): Promise<void> {
  inProgress.value = true;
  error.value = '';
  try {
    const user = await userService.me();
    nick.value = user.nick;
    authStore.setNick(user.nick);
    const pub = await userService.getPublicProfile(user.nick);
    profile.value = pub;
    bioDraft.value = pub.bio;
  } catch {
    error.value = 'Erro ao carregar perfil.';
  } finally {
    inProgress.value = false;
  }
}

async function saveBio(): Promise<void> {
  if (savingBio.value) return;
  savingBio.value = true;
  try {
    const newBio = await userService.editBio(bioDraft.value);
    if (profile.value) profile.value.bio = newBio;
  } catch {
    error.value = 'Erro ao salvar bio.';
  } finally {
    savingBio.value = false;
  }
}

function copyUrl(): void {
  navigator.clipboard.writeText(publicUrl.value)
    .then(() => {
      copied.value = true;
      window.setTimeout(() => { copied.value = false; }, 2000);
    })
    .catch(() => {
      error.value = 'Não foi possível copiar a URL.';
    });
}

function openVisitor(): void {
  window.open(`/u/${nick.value}`, '_blank');
}

onMounted(load);
</script>

<template>
  <section class="edit-profile">
    <PageHeader
      title="Meu perfil"
      description="Ajuste sua bio e veja como seu perfil publico aparece"
    />

    <p v-if="error" class="error">{{ error }}</p>

    <div v-if="inProgress" class="edit-profile__loading">Carregando...</div>

    <template v-if="profile">
      <div class="edit-profile__section">
        <h2>Editar bio</h2>
        <div class="edit-profile__bio-row">
          <input
            class="edit-profile__bio-input"
            v-model="bioDraft"
            maxlength="280"
            placeholder="Escreva sua bio"
            aria-label="Editar bio"
          />
          <button class="edit-profile__bio-save" :disabled="savingBio" @click="saveBio">
            {{ savingBio ? 'Salvando...' : 'Salvar' }}
          </button>
        </div>
        <span class="edit-profile__charcount">{{ bioDraft.length }}/280</span>
      </div>

      <div class="edit-profile__section">
        <h2>URL pública</h2>
        <div class="edit-profile__url-row">
          <code class="edit-profile__url">{{ publicUrl }}</code>
          <button @click="copyUrl">{{ copied ? 'Copiado!' : 'Copiar' }}</button>
        </div>
      </div>

      <div class="edit-profile__section">
        <h2>Prévia do perfil público</h2>
        <div class="edit-profile__preview">
          <p><strong>{{ profile.nick }}</strong></p>
          <p class="edit-profile__preview-bio">{{ profile.bio || '(sem bio)' }}</p>
          <p class="edit-profile__preview-counts">
            {{ profile.followers }} {{ profile.followers === 1 ? 'seguidor' : 'seguidores' }}
            ·
            {{ profile.following }} seguindo
          </p>
          <p v-if="profile.links.length">
            {{ profile.links.length }} {{ profile.links.length === 1 ? 'link' : 'links' }}
          </p>
          <p v-else>Nenhum link público</p>
        </div>
      </div>

      <div class="edit-profile__section">
        <button class="edit-profile__visitor-btn" @click="openVisitor">
          Ver como visitante
        </button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.edit-profile {
  max-width: 600px;
}

.edit-profile__loading {
  color: var(--color-text-secondary);
}

.error {
  color: #e53935;
  font-size: var(--font-small);
}

.edit-profile__section {
  margin-bottom: var(--space-lg);
}

.edit-profile__section h2 {
  font-size: var(--font-section);
  font-weight: 600;
  margin-bottom: var(--space-sm);
}

.edit-profile__bio-row {
  display: flex;
  gap: var(--space-sm);
  align-items: center;
}

.edit-profile__bio-input {
  flex: 1;
  min-width: 0;
  min-height: 40px;
  font-size: var(--font-body-sm);
  padding: var(--space-xs) var(--space-sm);
}

.edit-profile__bio-save {
  min-height: 40px;
}

.edit-profile__charcount {
  font-size: var(--font-small);
  color: var(--color-text-secondary);
}

.edit-profile__url-row {
  display: flex;
  gap: var(--space-sm);
  align-items: center;
}

.edit-profile__url {
  background: var(--color-bg-soft);
  padding: var(--space-xs) var(--space-sm);
  border-radius: var(--radius-sm);
  font-size: var(--font-small);
  word-break: break-all;
}

.edit-profile__preview {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  background: var(--color-surface);
}

.edit-profile__preview-bio {
  margin: var(--space-xs) 0;
  color: var(--color-text-secondary);
}

.edit-profile__preview-counts {
  font-size: var(--font-small);
  color: var(--color-text-secondary);
}

.edit-profile__visitor-btn {
  min-height: 40px;
  cursor: pointer;
}
</style>
