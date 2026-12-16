<script setup lang="ts">
import http from '@/http';
import LinkService from '@/service/LinkService';
import type { LinkWithVisibility } from '@/service/LinkService';
import Link from '@/domain/Link';
import router from '@/router';
import PageHeader from '@/components/layout/PageHeader.vue';
import { ref } from 'vue';

const linkService = new LinkService(http);
const description = ref('');
const url = ref('');
const isPublic = ref(false);
const inProgress = ref(false);
const error = ref('');

const isEditing = ref(false);
const linkId = ref('');
const originalIsPublic = ref(false);

const route = router.currentRoute.value;
if (route.name === 'editLink' && route.params.id) {
  isEditing.value = true;
  linkId.value = Array.isArray(route.params.id)
    ? route.params.id[0]
    : route.params.id;
}

function isValidUrl(val: string): boolean {
  return /^https?:\/\/.+/i.test(val.trim());
}

async function loadLink(): Promise<void> {
  inProgress.value = true;
  error.value = '';
  try {
    const link = await linkService.find(linkId.value);
    description.value = link.description;
    url.value = link.url;
    const all = await linkService.getAll();
    const found = all.find(l => l.id === linkId.value) as
      | LinkWithVisibility
      | undefined;
    if (found) {
      isPublic.value = found.isPublic;
      originalIsPublic.value = found.isPublic;
    }
  } catch {
    error.value = 'Não foi possível carregar o link.';
  } finally {
    inProgress.value = false;
  }
}

async function submitHandler(): Promise<void> {
  error.value = '';
  const desc = description.value.trim();
  const linkUrl = url.value.trim();

  if (!desc) {
    error.value = 'A descricao e obrigatoria.';
    return;
  }
  if (!linkUrl) {
    error.value = 'A URL e obrigatoria.';
    return;
  }
  if (!isValidUrl(linkUrl)) {
    error.value =
      'URL invalida. A URL deve comecar com http:// ou https://.';
    return;
  }

  inProgress.value = true;
  try {
    if (isEditing.value) {
      await linkService.changeDescription(linkId.value, desc);
      if (isPublic.value !== originalIsPublic.value) {
        await linkService.changeVisibility(
          linkId.value,
          isPublic.value
        );
      }
      router.push('/links');
    } else {
      const link = await linkService.create(new Link(desc, linkUrl));
      if (isPublic.value && link.id) {
        await linkService.changeVisibility(link.id, true);
      }
      router.push('/links');
    }
  } catch {
    inProgress.value = false;
    error.value =
      'Não foi possível salvar o link. Verifique os dados e tente novamente.';
  }
}

if (isEditing.value) {
  loadLink();
}
</script>

<template>
  <div class="form-view">
    <PageHeader
      :title="isEditing ? 'Editar link' : 'Novo link'"
      description="Guarde um link e escolha se ele aparece no seu perfil público"
    />

    <form @submit.prevent="submitHandler">
      <div class="form-view__field">
        <label for="desc">Descrição</label>
        <input
          type="text"
          id="desc"
          v-model="description"
          placeholder="Um video muito bom"
          :disabled="inProgress"
          :class="{ error: error && !description.trim() }"
          :aria-invalid="error && !description.trim() ? 'true' : 'false'"
          :aria-describedby="error ? 'link-form-error' : undefined"
          autocomplete="off"
        />
      </div>

      <div class="form-view__field">
        <label for="link-url">URL</label>
        <input
          type="text"
          id="link-url"
          v-model="url"
          placeholder="https://www.youtube.com/watch?v=..."
          :disabled="inProgress"
          :class="{ error: error && !url.trim() }"
          :aria-invalid="error && !url.trim() ? 'true' : 'false'"
          :aria-describedby="error ? 'link-form-error' : undefined"
          autocomplete="off"
        />
      </div>

      <div class="form-view__field">
        <label class="vis-label">
          <input
            type="checkbox"
            role="switch"
            v-model="isPublic"
            :disabled="inProgress"
          />
          <span>{{ isPublic ? 'Publico' : 'Privado' }}</span>
        </label>
        <p class="form-view__hint">
          Publico aparece no seu perfil público
        </p>
      </div>

      <span class="error" id="link-form-error" role="alert" v-if="error">{{ error }}</span>

      <div class="form-view__actions">
        <button
          type="submit"
          class="btn-primary"
          :disabled="inProgress"
        >
          {{ inProgress ? 'Salvando...' : isEditing ? 'Salvar' : 'Cadastrar' }}
        </button>
        <RouterLink to="/links" class="btn-outline form-view__cancel">
          Cancelar
        </RouterLink>
      </div>
    </form>
  </div>
</template>

<style scoped>
.form-view {
  max-width: 520px;
}

.form-view__field {
  margin-bottom: var(--space-lg);
}

.form-view__field label {
  display: block;
  font-weight: 600;
  font-size: var(--font-body-sm);
  margin-bottom: var(--space-xs);
  color: var(--color-text);
}

.form-view__field label.vis-label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: 0;
  white-space: nowrap;
}

.form-view__field input[type='text'] {
  width: 100%;
}

.vis-label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  cursor: pointer;
  font-weight: 600;
  font-size: var(--font-body-sm);
}

.form-view__hint {
  font-size: var(--font-small);
  color: var(--color-text-muted);
  margin-top: var(--space-xs);
}

.form-view__actions {
  display: flex;
  gap: var(--space-md);
  align-items: center;
  margin-top: var(--space-lg);
}

.form-view__cancel {
  text-decoration: none;
  font-size: var(--font-body-sm);
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-sm);
  color: var(--color-primary);
  min-height: 40px;
  display: inline-flex;
  align-items: center;
}
</style>
