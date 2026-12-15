import { reactive } from 'vue';

const versions = reactive<Record<string, number>>({});

export function avatarVersionFor(nick: string): number {
  return versions[nick] ?? 0;
}

export function bumpAvatarVersion(nick: string): void {
  versions[nick] = (versions[nick] ?? 0) + 1;
}
