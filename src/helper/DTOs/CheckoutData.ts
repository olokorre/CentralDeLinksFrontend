export default interface CheckoutData {
    paymentId: string;
    brCode: string | null;
    brCodeBase64: string | null;
    amountCents: number;
    expiresAt: string | null;
}
