import { apiRequest, triggerRealtimeRefresh } from "@/lib/api-client";

export interface PlanItem {
  slug: string;
  name: string;
  price_monthly_inr: number;
  price_annual_inr: number;
  credits: number;
  interviews: number;
  features: string[];
}

export const billingService = {
  getPlans: () => apiRequest<{ plans: PlanItem[] }>("/subscriptions/plans", { skipAuth: true }),
  getCurrent: () => apiRequest<any>("/subscriptions/current"),
  getInvoices: () => apiRequest<{ invoices: any[] }>("/subscriptions/invoices"),
  validateCoupon: (payload: { code: string; plan_slug: string; billing_cycle: string }) =>
    apiRequest<any>("/coupons/validate", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify(payload),
    }),
  createOrder: (payload: { plan_slug: string; billing_cycle: string; coupon_code?: string }) =>
    apiRequest<any>("/payments/create-order", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  verifyPayment: async (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    plan_slug: string;
    billing_cycle: string;
  }) => {
    const res = await apiRequest<any>("/payments/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    triggerRealtimeRefresh("billing");
    return res;
  },
};
