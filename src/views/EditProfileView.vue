<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import http from '@/http';
import UserService from '@/service/UserService';
import StoreService from '@/service/StoreService';
import { useAuthStore } from '@/stores/auth';
import PageHeader from '@/components/layout/PageHeader.vue';
import UserAvatar from '@/components/user/UserAvatar.vue';
import { bumpAvatarVersion } from '@/stores/avatar';
import type PublicProfileData from '@/helper/DTOs/PublicProfileData';
import { buildPublicProfileUrl } from '@/helper/publicUrl';

const userService = new UserService(http);
const storeService = new StoreService(http);
const authStore = useAuthStore();
const inProgress = ref(true);
const savingBio = ref(false);
const profile = ref<PublicProfileData | null>(null);
const bioDraft = ref('');
const nick = ref('');
const error = ref('');
const copied = ref(false);
const avatarVersion = ref(0);
const avatarPreview = ref('');
const avatarError = ref('');
const avatarSuccess = ref('');
const savingAvatar = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

const themeOptions = [
  { key: 'default', label: 'Padrão' },
  { key: 'aurora', label: 'Aurora' },
  { key: 'oceano', label: 'Oceano' },
  { key: 'grafite', label: 'Grafite' }
];
const ownedThemes = ref<string[]>(['default']);
const currentTheme = ref('default');
const themeSaving = ref('');
const themeSuccess = ref('');
const themeError = ref('');

function isThemeOwned(key: string): boolean {
  return key === 'default' || ownedThemes.value.includes(key);
}

async function selectTheme(key: string): Promise<void> {
  if (!isThemeOwned(key) || themeSaving.value) return;
  if (key === currentTheme.value) return;
  themeSaving.value = key;
  themeSuccess.value = '';
  themeError.value = '';
  try {
    await storeService.setTheme(key);
    currentTheme.value = key;
    if (profile.value) profile.value.theme = key;
    themeSuccess.value = 'Tema atualizado';
  } catch {
    themeError.value = 'Não foi possível atualizar o tema. Tente novamente.';
  } finally {
    themeSaving.value = '';
  }
}

const publicUrl = computed(() => buildPublicProfileUrl(nick.value));

async function load(): Promise<void> {
  inProgress.value = true;
  error.value = '';
  try {
    const user = await userService.me();
    nick.value = user.nick;
    authStore.setNick(user.nick);
    const [pub, catalog] = await Promise.all([
      userService.getPublicProfile(user.nick),
      storeService.catalog()
    ]);
    profile.value = pub;
    bioDraft.value = pub.bio;
    currentTheme.value = pub.theme ?? 'default';
    ownedThemes.value = [
      'default',
      ...catalog
        .filter((item) => item.featureKey.startsWith('theme:') && item.owned)
        .map((item) => item.featureKey.slice('theme:'.length))
    ];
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

function cropToSquare(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const side = Math.min(image.width, image.height);
      const sx = (image.width - side) / 2;
      const sy = (image.height - side) / 2;
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('canvas indisponível'));
        return;
      }
      ctx.drawImage(image, sx, sy, side, side, 0, 0, 256, 256);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('imagem inválida'));
    };
    image.src = url;
  });
}

async function onFileChange(event: Event): Promise<void> {
  avatarError.value = '';
  avatarSuccess.value = '';
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const validType = ['image/png', 'image/jpeg', 'image/webp'].includes(file.type);
  if (!validType || file.size > 2 * 1024 * 1024) {
    avatarError.value = 'Escolha uma imagem PNG, JPEG ou WebP de até 2MB.';
    input.value = '';
    return;
  }
  try {
    avatarPreview.value = await cropToSquare(file);
  } catch {
    avatarError.value = 'Escolha uma imagem PNG, JPEG ou WebP de até 2MB.';
    input.value = '';
  }
}

async function saveAvatar(): Promise<void> {
  if (!avatarPreview.value || savingAvatar.value) return;
  savingAvatar.value = true;
  avatarError.value = '';
  avatarSuccess.value = '';
  try {
    const version = await userService.uploadAvatar(avatarPreview.value);
    avatarVersion.value = version;
    bumpAvatarVersion(nick.value);
    avatarPreview.value = '';
    if (fileInput.value) fileInput.value.value = '';
    avatarSuccess.value = 'Foto de perfil atualizada.';
  } catch {
    avatarError.value = 'Não foi possível salvar a foto. Tente novamente.';
  } finally {
    savingAvatar.value = false;
  }
}

onMounted(load);
</script>

<template>
  <section class="edit-profile">
    <PageHeader
      description="Ajuste sua bio e veja como seu perfil público aparece"
    />

    <p v-if="error" id="edit-profile-error" class="error" role="alert">{{ error }}</p>

    <div v-if="inProgress" class="edit-profile__loading">Carregando...</div>

    <template v-if="profile">
      <div class="edit-profile__section">
        <h2>Foto de perfil</h2>
        <div class="edit-profile__avatar-row">
          <UserAvatar :key="avatarVersion" :nick="nick" :size="96" />
          <div class="edit-profile__avatar-controls">
            <label class="edit-profile__file-label" for="avatar-file">Escolher imagem</label>
            <input
              id="avatar-file"
              ref="fileInput"
              class="edit-profile__file-input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              :aria-invalid="avatarError ? 'true' : 'false'"
              :aria-describedby="avatarError ? 'avatar-error' : undefined"
              @change="onFileChange"
            />
            <span class="edit-profile__hint">PNG, JPEG ou WebP de até 2MB.</span>
          </div>
        </div>
        <div v-if="avatarPreview" class="edit-profile__avatar-preview">
          <img
            class="edit-profile__avatar-preview-img"
            :src="avatarPreview"
            alt="Prévia da nova foto"
          />
          <button
            class="edit-profile__avatar-save"
            :disabled="savingAvatar"
            @click="saveAvatar"
          >
            {{ savingAvatar ? 'Salvando...' : 'Salvar foto' }}
          </button>
        </div>
        <p v-if="avatarError" id="avatar-error" class="error" role="alert">{{ avatarError }}</p>
        <p v-if="avatarSuccess" class="edit-profile__success" role="status">{{ avatarSuccess }}</p>
      </div>

      <div class="edit-profile__section">
        <h2>Editar bio</h2>
        <div class="edit-profile__bio-row">
          <input
            class="edit-profile__bio-input"
            v-model="bioDraft"
            maxlength="280"
            placeholder="Escreva sua bio"
            aria-label="Editar bio"
            :aria-describedby="error ? 'edit-profile-error' : undefined"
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
        <h2>Tema do perfil</h2>
        <div class="edit-profile__themes">
          <div
            v-for="option in themeOptions"
            :key="option.key"
            class="edit-profile__theme"
            :class="{
              'edit-profile__theme--active': currentTheme === option.key,
              'edit-profile__theme--locked': !isThemeOwned(option.key)
            }"
          >
            <button
              class="edit-profile__theme-btn"
              :class="`edit-profile__theme-swatch--${option.key}`"
              :disabled="!isThemeOwned(option.key) || themeSaving === option.key"
              @click="selectTheme(option.key)"
            >
              <span class="edit-profile__theme-label">{{ option.label }}</span>
              <span
                v-if="!isThemeOwned(option.key)"
                class="edit-profile__theme-lock"
              >🔒</span>
            </button>
            <span
              v-if="currentTheme === option.key"
              class="edit-profile__theme-current"
            >Atual</span>
            <RouterLink
              v-else-if="!isThemeOwned(option.key)"
              to="/loja"
              class="edit-profile__theme-link"
            >Ver na loja</RouterLink>
          </div>
        </div>
        <p v-if="themeSuccess" class="edit-profile__success" role="status">{{ themeSuccess }}</p>
        <p v-if="themeError" class="error" role="alert">{{ themeError }}</p>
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

.edit-profile__avatar-row {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.edit-profile__avatar-controls {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.edit-profile__file-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-bg-soft);
  color: var(--color-text);
  font-size: var(--font-body-sm);
  font-weight: 500;
  cursor: pointer;
}

.edit-profile__file-label:hover {
  border-color: var(--color-primary);
}

.edit-profile__file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
  white-space: nowrap;
}

.edit-profile__hint {
  font-size: var(--font-small);
  color: var(--color-text-secondary);
}

.edit-profile__avatar-preview {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-top: var(--space-md);
}

.edit-profile__avatar-preview-img {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid var(--color-border);
}

.edit-profile__success {
  color: var(--color-primary);
  font-size: var(--font-small);
  margin-top: var(--space-xs);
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

.edit-profile__themes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: var(--space-sm);
}

.edit-profile__theme {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.edit-profile__theme-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  min-height: 56px;
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-md);
  border: 2px solid var(--color-border);
  color: var(--color-text);
  font-weight: 600;
}

.edit-profile__theme--active .edit-profile__theme-btn {
  border-color: var(--color-primary);
}

.edit-profile__theme--locked .edit-profile__theme-btn {
  cursor: not-allowed;
  opacity: 0.7;
}

.edit-profile__theme-swatch--default {
  background: var(--color-bg-soft);
}

.edit-profile__theme-swatch--aurora {
  background: linear-gradient(135deg, #fce7f3, #f9a8d4);
  color: #831843;
}

.edit-profile__theme-swatch--oceano {
  background: linear-gradient(135deg, #e0f2fe, #7dd3fc);
  color: #075985;
}

.edit-profile__theme-swatch--grafite {
  background: linear-gradient(135deg, #1f2229, #333842);
  color: #e6e8ec;
}

.edit-profile__theme-current {
  font-size: var(--font-small);
  color: var(--color-primary);
  font-weight: 600;
}

.edit-profile__theme-link {
  font-size: var(--font-small);
  font-weight: 500;
}
</style>
