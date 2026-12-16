<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed, nextTick } from 'vue';
import http from '@/http';
import StoreService, { formatPrice } from '@/service/StoreService';
import type StoreItem from '@/helper/DTOs/StoreItem';
import type CheckoutData from '@/helper/DTOs/CheckoutData';

const props = defineProps<{ item: StoreItem }>();
const emit = defineEmits<{ (e: 'close'): void; (e: 'paid'): void }>();

const storeService = new StoreService(http);

const checkout = ref<CheckoutData | null>(null);
const inProgress = ref(true);
const error = ref('');
const copied = ref(false);
const paid = ref(false);
const expired = ref(false);

const modalRef = ref<HTMLElement | null>(null);
const closeButtonRef = ref<HTMLButtonElement | null>(null);
let previouslyFocused: HTMLElement | null = null;

let pollTimer: number | null = null;
let closeTimer: number | null = null;

const expiresLabel = computed(() => {
  if (!checkout.value?.expiresAt) return '';
  const date = new Date(checkout.value.expiresAt);
  if (Number.isNaN(date.getTime())) return '';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `Expira às ${hh}:${mm}`;
});

function stopPolling(): void {
  if (pollTimer !== null) {
    window.clearInterval(pollTimer);
    pollTimer = null;
  }
}

function startPolling(): void {
  stopPolling();
  pollTimer = window.setInterval(checkStatus, 5000);
}

async function checkStatus(): Promise<void> {
  if (!checkout.value) return;
  try {
    const result = await storeService.purchase(checkout.value.paymentId);
    if (result.status === 'PAID') {
      stopPolling();
      paid.value = true;
      closeTimer = window.setTimeout(() => {
        emit('paid');
      }, 1500);
    } else if (result.status === 'EXPIRED') {
      stopPolling();
      expired.value = true;
    }
  } catch {
    /* mantém o polling em caso de erro temporário */
  }
}

async function loadCheckout(): Promise<void> {
  inProgress.value = true;
  error.value = '';
  expired.value = false;
  try {
    checkout.value = await storeService.checkout(props.item.featureKey);
    startPolling();
  } catch {
    error.value = 'Não foi possível gerar o código de pagamento. Tente novamente.';
  } finally {
    inProgress.value = false;
  }
}

async function copyCode(): Promise<void> {
  if (!checkout.value?.brCode) return;
  try {
    await navigator.clipboard.writeText(checkout.value.brCode);
    copied.value = true;
    window.setTimeout(() => { copied.value = false; }, 2000);
  } catch {
    error.value = 'Não foi possível copiar o código.';
  }
}

function trapFocus(event: KeyboardEvent): void {
  const modal = modalRef.value;
  if (!modal) return;
  const selector =
    'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
  const nodes = Array.from(
    modal.querySelectorAll<HTMLElement>(selector)
  ).filter((el) => el.offsetParent !== null || el === document.activeElement);
  if (nodes.length === 0) {
    event.preventDefault();
    return;
  }
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  const active = document.activeElement as HTMLElement | null;
  if (event.shiftKey) {
    if (active === first || !modal.contains(active)) {
      event.preventDefault();
      last.focus();
    }
  } else if (active === last) {
    event.preventDefault();
    first.focus();
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation();
    emit('close');
    return;
  }
  if (event.key === 'Tab') {
    trapFocus(event);
  }
}

onMounted(async () => {
  previouslyFocused = document.activeElement as HTMLElement | null;
  document.addEventListener('keydown', onKeydown);
  await loadCheckout();
  await nextTick();
  closeButtonRef.value?.focus();
});

onUnmounted(() => {
  stopPolling();
  if (closeTimer !== null) window.clearTimeout(closeTimer);
  document.removeEventListener('keydown', onKeydown);
  previouslyFocused?.focus();
});
</script>

<template>
  <div class="checkout-overlay" @click.self="emit('close')">
    <div
      ref="modalRef"
      class="checkout-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <button
        ref="closeButtonRef"
        class="checkout-modal__close"
        aria-label="Fechar"
        @click="emit('close')"
      >
        ×
      </button>

      <h2 id="checkout-modal-title" class="checkout-modal__title">{{ item.title }}</h2>
      <p class="checkout-modal__price">{{ formatPrice(item.priceCents) }}</p>

      <div v-if="inProgress" class="checkout-modal__loading">Gerando código...</div>
      <p v-else-if="error" class="checkout-modal__error" role="alert">{{ error }}</p>

      <template v-else-if="checkout">
        <p v-if="paid" class="checkout-modal__paid">Pagamento confirmado ✓</p>
        <p v-else-if="expired" class="checkout-modal__expired">Código expirado</p>
        <p v-else class="checkout-modal__status">Aguardando pagamento</p>

        <div v-if="!paid && !expired" class="checkout-modal__body">
          <img
            v-if="checkout.brCodeBase64"
            class="checkout-modal__qr"
            :src="checkout.brCodeBase64"
            alt="QR code para pagamento Pix"
          />

          <div v-if="checkout.brCode" class="checkout-modal__code-block">
            <code class="checkout-modal__code">{{ checkout.brCode }}</code>
            <button class="checkout-modal__copy" @click="copyCode">
              {{ copied ? 'Copiado!' : 'Copiar código' }}
            </button>
          </div>

          <p v-if="expiresLabel" class="checkout-modal__expires">{{ expiresLabel }}</p>
        </div>

        <button
          v-if="expired"
          class="checkout-modal__retry"
          @click="loadCheckout"
        >
          Gerar novo código
        </button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.checkout-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-md);
  z-index: 200;
}

.checkout-modal {
  position: relative;
  background: var(--color-surface);
  color: var(--color-text);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  max-width: 420px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: var(--shadow-lg);
}

.checkout-modal__close {
  position: absolute;
  top: var(--space-sm);
  right: var(--space-sm);
  width: 32px;
  height: 32px;
  min-height: 32px;
  padding: 0;
  border: none;
  background: transparent;
  font-size: 22px;
  line-height: 1;
  color: var(--color-text-secondary);
}

.checkout-modal__title {
  font-size: var(--font-section);
  font-weight: 600;
  padding-right: var(--space-lg);
}

.checkout-modal__price {
  color: var(--color-text-secondary);
  margin-bottom: var(--space-md);
}

.checkout-modal__loading,
.checkout-modal__status,
.checkout-modal__paid,
.checkout-modal__expired {
  font-size: var(--font-body-sm);
  margin-bottom: var(--space-md);
}

.checkout-modal__status {
  color: var(--color-text-secondary);
}

.checkout-modal__paid {
  color: var(--color-primary);
  font-weight: 600;
}

.checkout-modal__expired {
  color: #e53935;
  font-weight: 600;
}

.checkout-modal__error {
  color: #e53935;
  font-size: var(--font-small);
}

.checkout-modal__body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
}

.checkout-modal__qr {
  width: 220px;
  height: 220px;
  max-width: 100%;
  object-fit: contain;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.checkout-modal__code-block {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.checkout-modal__code {
  display: block;
  width: 100%;
  font-family: monospace;
  font-size: var(--font-small);
  word-break: break-all;
  background: var(--color-bg-soft);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: var(--space-sm);
  max-height: 96px;
  overflow-y: auto;
}

.checkout-modal__copy {
  min-height: 40px;
  border: 1px solid var(--color-primary);
  background: transparent;
  color: var(--color-primary);
  border-radius: var(--radius-sm);
  font-weight: 600;
}

.checkout-modal__copy:hover {
  background: var(--color-primary-bg);
}

.checkout-modal__expires {
  font-size: var(--font-small);
  color: var(--color-text-secondary);
}

.checkout-modal__retry {
  width: 100%;
  min-height: 40px;
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  font-weight: 600;
}

.checkout-modal__retry:hover {
  background: var(--color-primary-hover);
}
</style>
