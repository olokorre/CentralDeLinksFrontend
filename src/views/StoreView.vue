<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from 'vue';
import http from '@/http';
import StoreService, { formatPrice } from '@/service/StoreService';
import type StoreItem from '@/helper/DTOs/StoreItem';
import type PurchaseData from '@/helper/DTOs/PurchaseData';
import PageHeader from '@/components/layout/PageHeader.vue';
import CheckoutModal from '@/components/store/CheckoutModal.vue';
import { previewAurora, previewOceano, previewGrafite, previewBrandRemove, previewQr, previewBadge, previewFounder } from '@/assets/store/previews';


const storeService = new StoreService(http);

interface Preview {
  src: string;
  alt: string;
  fit?: 'cover' | 'contain';
}

const previews: Record<string, Preview> = {
  'theme:aurora': { src: previewAurora, alt: 'Perfil público com o tema Aurora aplicado', fit: 'cover' },
  'theme:oceano': { src: previewOceano, alt: 'Perfil público com o tema Oceano aplicado', fit: 'cover' },
  'theme:grafite': { src: previewGrafite, alt: 'Perfil público com o tema Grafite aplicado', fit: 'cover' },
  'brand:remove': {
    src: previewBrandRemove,
    alt: 'Antes e depois do rodapé do perfil, com e sem a marca Central de Links',
    fit: 'contain'
  },
  'qr:custom': { src: previewQr, alt: 'Exemplo do QR code do perfil com personalização', fit: 'contain' },
  'badge:supporter': {
    src: previewBadge,
    alt: 'Perfil público com o selo de apoiador ao lado do nick',
    fit: 'cover'
  },
  'pack:founder': {
    src: previewFounder,
    alt: 'Perfil público com todos os itens do Pacote Fundador aplicados',
    fit: 'cover'
  }
};

const items = ref<StoreItem[]>([]);
const purchases = ref<PurchaseData>({ items: [], payments: [] });
const inProgress = ref(true);
const error = ref('');
const selectedItem = ref<StoreItem | null>(null);
const refundingId = ref<string | null>(null);
const downloadingId = ref<string | null>(null);
const preview = ref<{ src: string; alt: string; title: string } | null>(null);

const cards = computed(() =>
  items.value.map((item) => ({
    item,
    preview: previews[item.featureKey] ?? null
  }))
);

const statusLabels: Record<string, string> = {
  PENDING: 'Aguardando pagamento',
  PAID: 'Pago',
  EXPIRED: 'Expirado',
  REFUNDED: 'Reembolsado'
};

function ownsFounder(): boolean {
  return purchases.value.items.some((item) => item.featureKey === 'pack:founder');
}

function isCoveredByPack(item: StoreItem): boolean {
  return !item.owned && ownsFounder() && item.featureKey.startsWith('theme:');
}

function itemTitle(featureKey: string): string {
  return items.value.find((item) => item.featureKey === featureKey)?.title ?? featureKey;
}

function canRefund(payment: { status: string; paidAt: string | null }): boolean {
  if (payment.status !== 'PAID' || !payment.paidAt) return false;
  const paidAt = new Date(payment.paidAt).getTime();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  return Date.now() - paidAt <= sevenDays;
}

function canReceipt(payment: { status: string }): boolean {
  return payment.status === 'PAID' || payment.status === 'REFUNDED';
}

async function downloadReceipt(payment: { id: string; status: string }): Promise<void> {
  if (downloadingId.value) return;
  downloadingId.value = payment.id;
  error.value = '';
  try {
    const blob = await storeService.receipt(payment.id);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `recibo-${payment.id}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch {
    error.value = 'Não foi possível baixar o recibo. Tente novamente.';
  } finally {
    downloadingId.value = null;
  }
}

async function load(): Promise<void> {
  inProgress.value = true;
  error.value = '';
  try {
    const [catalog, history] = await Promise.all([
      storeService.catalog(),
      storeService.purchases()
    ]);
    items.value = catalog;
    purchases.value = history;
  } catch {
    error.value = 'Não foi possível carregar a loja. Tente novamente.';
  } finally {
    inProgress.value = false;
  }
}

function openCheckout(item: StoreItem): void {
  selectedItem.value = item;
}

function closeCheckout(): void {
  selectedItem.value = null;
}

function openPreview(item: StoreItem, p: Preview): void {
  preview.value = { src: p.src, alt: p.alt, title: item.title };
}

function closePreview(): void {
  preview.value = null;
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') closePreview();
}

async function onPaid(): Promise<void> {
  selectedItem.value = null;
  await load();
}

async function refund(paymentId: string): Promise<void> {
  if (refundingId.value) return;
  refundingId.value = paymentId;
  error.value = '';
  try {
    await storeService.refund(paymentId);
    await load();
  } catch {
    error.value = 'Não foi possível solicitar o reembolso. Tente novamente.';
  } finally {
    refundingId.value = null;
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
  load();
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <section class="store">
    <PageHeader description="Recursos de compra única para o seu perfil" />

    <p v-if="error" class="store__error">{{ error }}</p>
    <div v-if="inProgress" class="store__loading">Carregando...</div>

    <template v-else>
      <div class="store__grid">
        <article v-for="card in cards" :key="card.item.featureKey" class="store-card">
          <button
            v-if="card.preview"
            type="button"
            class="store-card__preview"
            :aria-label="`Ampliar imagem: ${card.item.title}`"
            @click="openPreview(card.item, card.preview)"
          >
            <img
              :src="card.preview.src"
              :alt="card.preview.alt"
              :style="{ objectFit: card.preview.fit ?? 'cover' }"
              loading="lazy"
            />
          </button>
          <h3 class="store-card__title">{{ card.item.title }}</h3>
          <p class="store-card__description">{{ card.item.description }}</p>
          <div class="store-card__footer">
            <span v-if="card.item.owned" class="store-card__owned">Já é seu</span>
            <span v-else-if="isCoveredByPack(card.item)" class="store-card__pack">
              Incluído no Pacote Fundador
            </span>
            <button
              v-else
              class="store-card__buy"
              @click="openCheckout(card.item)"
            >
              Comprar por {{ formatPrice(card.item.priceCents) }}
            </button>
          </div>
        </article>
      </div>

      <div v-if="purchases.payments.length" class="store__history">
        <h2 class="store__history-title">Minhas compras</h2>
        <ul class="store__history-list">
          <li
            v-for="payment in purchases.payments"
            :key="payment.id"
            class="store__history-item"
          >
            <div class="store__history-info">
              <span class="store__history-name">{{ itemTitle(payment.featureKey) }}</span>
              <span class="store__history-price">{{ formatPrice(payment.amountCents) }}</span>
            </div>
            <div class="store__history-actions">
              <span class="store__history-status" :data-status="payment.status">
                {{ statusLabels[payment.status] ?? payment.status }}
              </span>
              <button
                v-if="canReceipt(payment)"
                class="store__receipt"
                :disabled="downloadingId === payment.id"
                @click="downloadReceipt(payment)"
              >
                {{ downloadingId === payment.id
                  ? 'Baixando...'
                  : (payment.status === 'REFUNDED' ? 'Recibo (reembolsado)' : 'Baixar recibo') }}
              </button>
              <button
                v-if="canRefund(payment)"
                class="store__refund"
                :disabled="refundingId === payment.id"
                @click="refund(payment.id)"
              >
                {{ refundingId === payment.id ? 'Solicitando...' : 'Solicitar reembolso' }}
              </button>
            </div>
          </li>
        </ul>
      </div>
    </template>

    <CheckoutModal
      v-if="selectedItem"
      :item="selectedItem"
      @close="closeCheckout"
      @paid="onPaid"
    />

    <div
      v-if="preview"
      class="preview-overlay"
      role="dialog"
      aria-modal="true"
      @click.self="closePreview"
    >
      <div class="preview-modal">
        <button
          type="button"
          class="preview-modal__close"
          aria-label="Fechar"
          @click="closePreview"
        >
          ×
        </button>
        <p class="preview-modal__title">{{ preview.title }}</p>
        <img class="preview-modal__image" :src="preview.src" :alt="preview.alt" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.store__error {
  color: #e53935;
  font-size: var(--font-small);
  margin-bottom: var(--space-md);
}

.store__loading {
  color: var(--color-text-secondary);
}

.store__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--space-md);
}

.store-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  background: var(--color-surface);
  min-width: 0;
}

.store-card__preview {
  display: block;
  width: 100%;
  aspect-ratio: 5 / 4;
  min-height: 0;
  padding: 0;
  margin-bottom: var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-soft);
  overflow: hidden;
  cursor: zoom-in;
}

.store-card__preview img {
  display: block;
  width: 100%;
  height: 100%;
}

.store-card__title {
  font-size: var(--font-section);
  font-weight: 600;
  margin-bottom: var(--space-xs);
}

.store-card__description {
  flex: 1;
  color: var(--color-text-secondary);
  font-size: var(--font-small);
  margin-bottom: var(--space-md);
}

.store-card__footer {
  display: flex;
  align-items: center;
  min-height: 40px;
}

.store-card__owned {
  color: var(--color-primary);
  font-weight: 600;
  font-size: var(--font-body-sm);
}

.store-card__pack {
  color: var(--color-text-secondary);
  font-size: var(--font-small);
}

.store-card__buy {
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  min-height: 40px;
  padding: 0 var(--space-md);
  font-weight: 600;
  width: 100%;
}

.store-card__buy:hover {
  background: var(--color-primary-hover);
}

.store__history {
  margin-top: var(--space-xl);
}

.store__history-title {
  font-size: var(--font-section);
  font-weight: 600;
  margin-bottom: var(--space-md);
}

.store__history-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.store__history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  flex-wrap: wrap;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-sm) var(--space-md);
  background: var(--color-surface);
}

.store__history-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.store__history-name {
  font-weight: 600;
  font-size: var(--font-body-sm);
}

.store__history-price {
  color: var(--color-text-secondary);
  font-size: var(--font-small);
}

.store__history-actions {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.store__history-status {
  font-size: var(--font-small);
  color: var(--color-text-secondary);
}

.store__history-status[data-status="PAID"] {
  color: var(--color-primary);
}

.store__history-status[data-status="REFUNDED"] {
  color: var(--color-text-muted);
}

.store__refund {
  min-height: 36px;
  padding: 0 var(--space-md);
  border: 1px solid var(--color-border);
  background: transparent;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: var(--font-small);
}

.store__refund:hover:not(:disabled) {
  border-color: #e53935;
  color: #e53935;
}

.store__receipt {
  min-height: 36px;
  padding: 0 var(--space-md);
  border: 1px solid var(--color-border);
  background: transparent;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: var(--font-small);
}

.store__receipt:hover:not(:disabled) {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.store__receipt:disabled {
  opacity: 0.6;
}

.preview-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-md);
  z-index: 300;
}

.preview-modal {
  position: relative;
  background: var(--color-surface);
  color: var(--color-text);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  width: 100%;
  max-width: 860px;
  max-height: 92vh;
  overflow: auto;
  box-shadow: var(--shadow-lg);
}

.preview-modal__title {
  font-size: var(--font-section);
  font-weight: 600;
  padding-right: var(--space-xl);
  margin-bottom: var(--space-sm);
}

.preview-modal__image {
  display: block;
  width: 100%;
  height: auto;
  border-radius: var(--radius-sm);
}

.preview-modal__close {
  position: absolute;
  top: var(--space-sm);
  right: var(--space-sm);
  width: 36px;
  height: 36px;
  min-height: 36px;
  padding: 0;
  border: none;
  background: transparent;
  font-size: 24px;
  line-height: 1;
  color: var(--color-text-secondary);
}

.preview-modal__close:hover {
  color: var(--color-text);
}
</style>
