<script setup lang="ts">
import http from '@/http';
import LinkService from '@/service/LinkService';
import type { LinkWithVisibility } from '@/service/LinkService';
import EmptyState from '@/components/layout/EmptyState.vue';
import PageHeader from '@/components/layout/PageHeader.vue';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const linkService = new LinkService(http);
const links = ref<LinkWithVisibility[]>([]);
const search = ref('');
const inProgress = ref(false);
const error = ref('');
const toggling = ref('');
const deleting = ref('');
const confirming = ref('');

const filteredLinks = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return links.value;
  return links.value.filter(link =>
    link.description.toLowerCase().includes(term) ||
    link.url.toLowerCase().includes(term)
  );
});

const hasPublicLinks = computed(() =>
  links.value.some(link => link.isPublic)
);

async function loadLinks(): Promise<void> {
  inProgress.value = true;
  error.value = '';
  try {
    links.value = await linkService.getAll();
  } catch {
    error.value = 'Não foi possível carregar os links. Tente novamente.';
  } finally {
    inProgress.value = false;
  }
}

function goToNewLink() {
  router.push('/link');
}

function goToEdit(id?: string) {
  router.push(`/link/${id}/edit`);
}

function goToShare(id?: string) {
  router.push(`/link/${id}`);
}

function startDelete(id?: string) {
  confirming.value = id ?? '';
}

function cancelDelete() {
  confirming.value = '';
}

async function confirmDelete(link: LinkWithVisibility): Promise<void> {
  if (!link.id) return;
  deleting.value = link.id;
  error.value = '';
  try {
    await linkService.remove(link);
    links.value = links.value.filter(l => l.id !== link.id);
  } catch {
    error.value = 'Não foi possível excluir o link. Tente novamente.';
  } finally {
    deleting.value = '';
    confirming.value = '';
  }
}

async function toggleVisibility(link: LinkWithVisibility): Promise<void> {
  if (toggling.value || !link.id) return;
  toggling.value = link.id;
  error.value = '';
  const prev = link.isPublic;
  link.isPublic = !link.isPublic;
  try {
    await linkService.changeVisibility(link.id, link.isPublic);
  } catch {
    link.isPublic = prev;
    error.value = 'Não foi possível alterar a visibilidade.';
  } finally {
    toggling.value = '';
  }
}

function truncateUrl(url: string, max = 48): string {
  if (url.length <= max) return url;
  const head = Math.ceil(max * 0.6);
  const tail = max - head;
  return url.slice(0, head) + '…' + url.slice(url.length - tail);
}

loadLinks();
</script>

<template>
  <div class="grid-view">
    <PageHeader
      description="Gerencie seus links e a visibilidade de cada um"
    />

    <div class="grid-view__toolbar">
      <input
        type="text"
        class="grid-view__search"
        placeholder="Buscar por descrição ou URL..."
        aria-label="Buscar links"
        v-model="search"
        autocomplete="off"
      />
      <button class="btn-primary" @click="goToNewLink">Novo link</button>
    </div>

    <div v-if="!hasPublicLinks && links.length" class="grid-view__banner">
      Seu perfil público está vazio — marque links como públicos para
      aparecerem no seu perfil.
    </div>

    <span class="error" v-if="error && links.length">{{ error }}</span>

    <div v-if="inProgress && !links.length" class="grid-view__loading">
      Carregando...
    </div>

    <div v-else-if="error && !links.length">
      <EmptyState icon="⚠️" title="Não foi possível carregar" :message="error">
        <template #action>
          <button class="btn-primary" @click="loadLinks">
            Tentar de novo
          </button>
        </template>
      </EmptyState>
    </div>

    <div v-else-if="filteredLinks.length" class="grid-view__table-wrap">
      <table class="grid-view__table">
        <thead>
          <tr>
            <th>Descrição</th>
            <th>URL</th>
            <th>Visibilidade</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="link in filteredLinks" :key="link.id" class="link-row">
            <td class="cell-desc" data-label="Descrição">{{ link.description }}</td>
            <td class="cell-url" data-label="URL">
              <a :href="link.url" target="_blank" :title="link.url">
                {{ truncateUrl(link.url) }}
              </a>
            </td>
            <td class="cell-vis" data-label="Visibilidade">
              <label
                class="vis-toggle"
                :class="{ disabled: toggling === link.id }"
              >
                <input
                  type="checkbox"
                  role="switch"
                  :checked="link.isPublic"
                  :disabled="toggling === link.id"
                  @change="toggleVisibility(link)"
                />
                <span>{{ link.isPublic ? 'Público' : 'Privado' }}</span>
              </label>
            </td>
            <td class="cell-actions" data-label="Ações">
              <button
                class="btn-quiet"
                @click="goToEdit(link.id)"
                title="Editar"
              >
                Editar
              </button>
              <button
                class="btn-quiet"
                @click="goToShare(link.id)"
                title="Compartilhar"
              >
                Compartilhar
              </button>
              <button
                v-if="confirming !== link.id"
                class="btn-sm btn-outline btn-danger"
                @click="startDelete(link.id)"
                title="Excluir"
              >
                Excluir
              </button>
              <span v-else class="delete-confirm">
                <button
                  class="btn-sm btn-primary"
                  :disabled="deleting === link.id"
                  @click="confirmDelete(link)"
                >
                  {{ deleting === link.id ? 'Excluindo...' : 'Confirmar' }}
                </button>
                <button
                  class="btn-sm btn-outline"
                  :disabled="!!deleting"
                  @click="cancelDelete"
                >
                  Cancelar
                </button>
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <EmptyState
      v-else-if="!inProgress && links.length === 0"
      icon="🔗"
      title="Nenhum link ainda"
      message="Comece a guardar suas pérolas favoritas na Central de Links."
    >
      <template #action>
        <button class="btn-primary" @click="goToNewLink">Novo link</button>
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="!inProgress && links.length && !filteredLinks.length"
      icon="🔍"
      title="Nenhum link encontrado"
      message="Nenhum link corresponde à sua busca."
    />
  </div>
</template>

<style scoped>
.grid-view__toolbar {
  display: flex;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
  align-items: center;
  flex-wrap: wrap;
}

.grid-view__search {
  flex: 1;
  min-width: 260px;
}

.grid-view__banner {
  background: var(--color-primary-bg);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-sm);
  padding: var(--space-sm) var(--space-md);
  font-size: var(--font-small);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-md);
}

.grid-view__loading {
  padding: var(--space-xl);
  text-align: center;
  color: var(--color-text-secondary);
}

.grid-view__table-wrap {
  overflow-x: auto;
}

.grid-view__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--font-body-sm);
}

.grid-view__table th {
  text-align: left;
  padding: var(--space-sm) var(--space-md);
  border-bottom: 2px solid var(--color-border);
  font-weight: 600;
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.grid-view__table td {
  padding: var(--space-xs) var(--space-md);
  border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}

.cell-desc {
  font-weight: 500;
  min-width: 120px;
}

.cell-url {
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cell-url a {
  color: var(--color-text-secondary);
}

.cell-vis {
  white-space: nowrap;
}

.vis-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: var(--font-small);
  color: var(--color-text);
}

.vis-toggle input {
  appearance: none;
  -webkit-appearance: none;
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: var(--color-bg-mute);
  position: relative;
  cursor: pointer;
  transition: background 0.2s;
  flex-shrink: 0;
  margin: 0;
  min-height: 0;
  height: 20px;
  width: 36px;
}

.vis-toggle input::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s;
}

.vis-toggle input:checked {
  background: var(--color-primary);
}

.vis-toggle input:checked::before {
  transform: translateX(16px);
}

.vis-toggle.disabled {
  opacity: 0.5;
  pointer-events: none;
}

.cell-actions {
  display: flex;
  gap: var(--space-sm);
  flex-wrap: nowrap;
  align-items: center;
}

.btn-sm {
  font-size: var(--font-small);
  min-height: 32px;
  padding: var(--space-xs) var(--space-sm);
}

.btn-quiet {
  background: transparent;
  border: none;
  color: var(--color-text-secondary);
  cursor: pointer;
  font-size: var(--font-small);
  min-height: 32px;
  padding: var(--space-xs) var(--space-sm);
  border-radius: var(--radius-sm);
}

.btn-quiet:hover {
  background: var(--color-bg-mute);
  color: var(--color-text);
}

.btn-danger {
  color: #e53935;
  border-color: #e53935;
}

.btn-danger:hover:not(:disabled) {
  background: rgba(229, 57, 53, 0.08);
}

.delete-confirm {
  display: flex;
  gap: var(--space-xs);
  align-items: center;
}

@media (max-width: 719px) {
  .grid-view__table-wrap {
    overflow-x: visible;
  }

  .grid-view__table,
  .grid-view__table tbody,
  .grid-view__table tr,
  .grid-view__table td {
    display: block;
    width: 100%;
  }

  .grid-view__table thead {
    display: none;
  }

  .link-row {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-sm) 0;
    margin-bottom: var(--space-sm);
  }

  .grid-view__table td {
    padding: var(--space-xs) var(--space-md);
    border-bottom: 1px solid var(--color-border);
  }

  .grid-view__table tr:last-child td:last-child {
    border-bottom: none;
  }

  .grid-view__table td::before {
    content: attr(data-label);
    display: block;
    font-size: var(--font-small);
    font-weight: 600;
    color: var(--color-text-secondary);
    margin-bottom: 2px;
  }

  .cell-actions {
    flex-wrap: wrap;
  }

  .cell-url {
    max-width: none;
    white-space: normal;
  }

  .cell-url a {
    word-break: break-all;
  }
}
</style>
