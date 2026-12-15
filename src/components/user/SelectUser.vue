<script setup lang="ts">
import type Link from '@/domain/Link';
import type User from '@/domain/User';
import http from '@/http';
import LinkService from '@/service/LinkService';
import { ref } from 'vue';

defineProps<{
    user: User
    link: Link
    index: number
}>();
const emit = defineEmits(['shared']);

const linkService = new LinkService(http);
const inProgress = ref(false);
const error = ref('');

async function share(user: User, link: Link): Promise<void> {
    inProgress.value = true;
    error.value = '';
    try {
        await linkService.share(user, link);
        emit('shared');
    } catch (e) {
        error.value = `Não foi possível compartilhar com ${user.nick}. Tente novamente.`;
    } finally {
        inProgress.value = false;
    }
}
</script>

<template>
    <div class="select-user">
        <span class="select-user__nick">@{{ user.nick }}</span>
        <button
            type="button"
            class="btn-primary select-user__btn"
            :disabled="inProgress"
            @click="share(user, link)"
        >
            {{ inProgress ? 'Compartilhando...' : 'Compartilhar' }}
        </button>
        <span class="error select-user__error" v-if="error">{{ error }}</span>
    </div>
</template>

<style scoped>
.select-user {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-md);
    flex-wrap: wrap;
    padding: var(--space-sm) var(--space-md);
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
}

.select-user__nick {
    font-weight: 600;
    color: var(--color-text);
    overflow-wrap: anywhere;
}

.select-user__btn {
    min-height: 36px;
    font-size: var(--font-small);
    padding: var(--space-xs) var(--space-md);
}

.select-user__error {
    flex-basis: 100%;
}
</style>
