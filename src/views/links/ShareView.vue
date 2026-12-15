<script lang="ts" setup>
import router from '@/router';
import { onMounted, ref, watchEffect } from 'vue';
import UserService from "@/service/UserService";
import http from '@/http';
import type User from '@/domain/User';
import LinkService from '@/service/LinkService';
import type Link from '@/domain/Link';
import SelectUser from '@/components/user/SelectUser.vue';
import PageHeader from '@/components/layout/PageHeader.vue';

const nick = ref('');
let searchTimer: any;
const userService = new UserService(http);
const linkService = new LinkService(http);
const linkId = Array.isArray(router.currentRoute.value.params.id) ? router.currentRoute.value.params.id[0] : router.currentRoute.value.params.id;
const link = ref<Link>();
const loadError = ref('');
const me = ref<User>();
const users = ref<User[]>([]);
const searching = ref(false);
const searched = ref(false);
const componentKey = ref(0);

function goBack(): void {
    router.push("/links");
}

onMounted(async () => {
    try {
        [link.value, me.value] = await Promise.all([
            linkService.find(linkId),
            userService.me()
        ]);
    } catch (e) {
        loadError.value = 'Não foi possível carregar o link. Tente novamente.';
    }
});

watchEffect(() => {
    if (searchTimer) clearTimeout(searchTimer);
    searched.value = false;
    const term = nick.value.trim();
    if (!term) {
        users.value = [];
        componentKey.value++;
        return;
    }
    searchTimer = setTimeout(async () => {
        searching.value = true;
        try {
            const found = await userService.search(term);
            users.value = found.filter(user => user.id !== me.value?.id);
        } catch (e) {
            users.value = [];
        } finally {
            searching.value = false;
            searched.value = true;
            componentKey.value++;
        }
    }, 600);
});
</script>

<template>
    <div class="share-view">
        <PageHeader
            title="Compartilhar link"
            :description="link
                ? `Escolha quem vai receber “${link.description}”`
                : 'Escolha quem vai receber este link'"
        />

        <p class="error" v-if="loadError">{{ loadError }}</p>

        <template v-if="link">
            <div class="share-view__field">
                <label for="nick">Buscar pessoa</label>
                <input
                    type="text"
                    id="nick"
                    v-model="nick"
                    placeholder="Digite o nick..."
                    autocomplete="off"
                />
            </div>

            <p class="share-view__hint" v-if="!nick.trim()">
                Digite um nick para encontrar pessoas.
            </p>
            <p class="share-view__hint" v-else-if="searching">Buscando...</p>
            <p class="share-view__hint" v-else-if="searched && !users.length">
                Nenhuma pessoa encontrada.
            </p>

            <div class="share-view__list" v-else-if="users.length" :key="componentKey">
                <SelectUser
                    v-for="(user, index) in users"
                    :key="user.id"
                    :index="index + 1"
                    :user="user"
                    :link="link"
                    @shared="goBack()"
                />
            </div>
        </template>

        <div class="share-view__actions">
            <RouterLink to="/links" class="btn-outline share-view__back">
                Voltar
            </RouterLink>
        </div>
    </div>
</template>

<style scoped>
.share-view {
    max-width: 560px;
}

.share-view__field {
    margin-bottom: var(--space-md);
}

.share-view__field label {
    display: block;
    font-weight: 600;
    font-size: var(--font-body-sm);
    margin-bottom: var(--space-xs);
    color: var(--color-text);
}

.share-view__field input[type='text'] {
    width: 100%;
}

.share-view__hint {
    color: var(--color-text-muted);
    font-size: var(--font-small);
}

.share-view__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
}

.share-view__actions {
    margin-top: var(--space-lg);
}

.share-view__back {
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
