<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import http from '@/http';
import UserService from '@/service/UserService';
import { avatarVersionFor } from '@/stores/avatar';

const props = withDefaults(defineProps<{
  nick: string;
  size?: number;
  round?: boolean;
}>(), {
  size: 40,
  round: true,
});

const userService = new UserService(http);
const failed = ref(false);

const avatarUrl = computed(() => {
  const base = userService.avatarUrl(props.nick);
  const version = avatarVersionFor(props.nick);
  return version ? `${base}?v=${version}` : base;
});

const initial = computed(() => props.nick.charAt(0).toUpperCase());

const fallbackHue = computed(() => {
  let sum = 0;
  for (let i = 0; i < props.nick.length; i++) {
    sum += props.nick.charCodeAt(i);
  }
  return sum % 360;
});

const containerStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
}));

const fallbackStyle = computed(() => ({
  background: `hsl(${fallbackHue.value}, 35%, 45%)`,
  fontSize: `${Math.round(props.size * 0.4)}px`,
}));

watch(() => props.nick, () => {
  failed.value = false;
});
</script>

<template>
  <span
    class="user-avatar"
    :class="{ 'user-avatar--round': round }"
    :style="containerStyle"
  >
    <img
      v-if="!failed"
      class="user-avatar__img"
      :src="avatarUrl"
      :alt="'Foto de ' + nick"
      :width="size"
      :height="size"
      @error="failed = true"
    />
    <span
      v-else
      class="user-avatar__initial"
      :style="fallbackStyle"
    >{{ initial }}</span>
  </span>
</template>

<style scoped>
.user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex: none;
  border-radius: var(--radius-sm);
  background: var(--color-bg-mute);
}

.user-avatar--round {
  border-radius: 50%;
}

.user-avatar__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-avatar__initial {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #fff;
  font-weight: 700;
  line-height: 1;
  text-transform: uppercase;
}
</style>
