export default interface PurchaseData {
    items: { featureKey: string; grantedAt: string }[];
    payments: { id: string; featureKey: string; amountCents: number; status: string; paidAt: string | null; createdAt: string }[];
}
