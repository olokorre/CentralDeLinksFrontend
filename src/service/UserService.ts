import Link from "@/domain/Link";
import User from "@/domain/User";
import type DiscoverUser from "@/helper/DTOs/DiscoverUser";
import type PublicProfileData from "@/helper/DTOs/PublicProfileData";
import type UserData from "@/helper/DTOs/UserData";
import type { AxiosInstance } from "axios";
import { useAuthStore } from "@/stores/auth";
import configuration from "@/configuration";

export default class UserService {

    constructor (readonly http: AxiosInstance) {
    }

    private storeToken(accessToken: string): void {
        useAuthStore().setToken(accessToken);
    }

    async login(userData: UserData): Promise<void> {
        const response = await this.http.post('/auth/login', {
            nick: userData.nick,
            password: userData.password
        });
        this.storeToken(response.data.accessToken);
    }

    async register(userData: UserData): Promise<void> {
        if (userData.password !== userData.coPassword)
            throw new Error("As senhas não conferem");
        const response = await this.http.post('/auth/register', {
            nick: userData.nick,
            password: userData.password
        });
        this.storeToken(response.data.accessToken);
    }

    async me(): Promise<User> {
        const response = await this.http.post('/auth/me');
        return new User(response.data.id, response.data.nick);
    }

    async search(nick: string): Promise<User[]> {
        const response = await this.http.post('/user/search', { nick });
        return response.data.map((user: { id: string, nick: string }) => new User(user.id, user.nick));
    }

    async discover(page = 1, limit = 12): Promise<DiscoverUser[]> {
        const response = await this.http.get('/user/discover', { params: { page, limit } });
        return response.data.map((user: { nick: string, bio: string, avatarVersion: number, publicLinksCount: number }) => ({
            nick: user.nick,
            bio: user.bio,
            avatarVersion: user.avatarVersion,
            publicLinksCount: user.publicLinksCount
        }));
    }

    async following(): Promise<string[]> {
        const response = await this.http.get('/user/following');
        return response.data.map((user: { nick: string }) => user.nick);
    }

    async getPublicProfile(nick: string): Promise<PublicProfileData> {
        const response = await this.http.get(`/profile/${nick}`);
        const links = response.data.links.map((link: { id: string, description: string, url: string }) =>
            new Link(link.description, link.url, link.id));
        return {
            nick: response.data.nick,
            bio: response.data.bio,
            links,
            followers: response.data.followers,
            following: response.data.following,
            isFollowing: response.data.isFollowing,
            theme: response.data.theme,
            brandRemoved: response.data.brandRemoved,
            badge: response.data.badge,
            qrCustom: response.data.qrCustom
        };
    }

    async follow(nick: string): Promise<void> {
        await this.http.post(`/profile/${nick}/follow`);
    }

    async unfollow(nick: string): Promise<void> {
        await this.http.delete(`/profile/${nick}/follow`);
    }

    async editBio(bio: string): Promise<string> {
        const response = await this.http.patch('/profile', { bio });
        return response.data.bio;
    }

    async changePassword(currentPassword: string, newPassword: string, rePassword: string): Promise<void> {
        await this.http.post('/auth/change_password', {
            password: currentPassword,
            newPassword,
            rePassword
        });
    }

    avatarUrl(nick: string): string {
        return `${configuration.baseUrl}/profile/${encodeURIComponent(nick)}/avatar`;
    }

    async uploadAvatar(image: string): Promise<number> {
        const response = await this.http.post('/profile/avatar', { image });
        return response.data.avatarVersion;
    }

    async exportarDados(): Promise<Blob> {
        const response = await this.http.get('/auth/export', { responseType: 'blob' });
        return response.data;
    }

    async excluirConta(senha: string): Promise<void> {
        await this.http.delete('/auth/me', { data: { senha } });
    }

}
