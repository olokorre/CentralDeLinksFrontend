import type CheckoutData from "@/helper/DTOs/CheckoutData";
import type PurchaseData from "@/helper/DTOs/PurchaseData";
import type StoreItem from "@/helper/DTOs/StoreItem";
import type { AxiosInstance } from "axios";

export default class StoreService {

    constructor (readonly http: AxiosInstance) {
    }

    async catalog(): Promise<StoreItem[]> {
        const response = await this.http.get('/store/catalog');
        return response.data.map((item: StoreItem) => ({
            featureKey: item.featureKey,
            title: item.title,
            description: item.description,
            priceCents: item.priceCents,
            owned: item.owned
        }));
    }

    async checkout(featureKey: string): Promise<CheckoutData> {
        const response = await this.http.post('/store/checkout', { featureKey });
        return {
            paymentId: response.data.paymentId,
            brCode: response.data.brCode,
            brCodeBase64: response.data.brCodeBase64,
            amountCents: response.data.amountCents,
            expiresAt: response.data.expiresAt
        };
    }

    async purchases(): Promise<PurchaseData> {
        const response = await this.http.get('/store/purchases');
        return {
            items: response.data.items,
            payments: response.data.payments
        };
    }

    async purchase(id: string): Promise<{ status: string, brCode: string | null, brCodeBase64: string | null, paidAt: string | null }> {
        const response = await this.http.get(`/store/purchases/${id}`);
        return {
            status: response.data.status,
            brCode: response.data.brCode,
            brCodeBase64: response.data.brCodeBase64,
            paidAt: response.data.paidAt
        };
    }

    async setTheme(themeKey: string): Promise<{ themeKey: string }> {
        const response = await this.http.patch('/store/theme', { themeKey });
        return { themeKey: response.data.themeKey };
    }

    async refund(id: string): Promise<{ status: string }> {
        const response = await this.http.post(`/store/purchases/${id}/refund`);
        return { status: response.data.status };
    }

    async receipt(paymentId: string): Promise<Blob> {
        const response = await this.http.get(`/store/purchases/${paymentId}/receipt`, { responseType: 'blob' });
        return response.data as Blob;
    }

}

export function formatPrice(cents: number): string {
    return "R$ " + (cents / 100).toFixed(2).replace(".", ",");
}
