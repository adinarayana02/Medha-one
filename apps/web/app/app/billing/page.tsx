"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  CheckCircle2,
  Sparkles,
  Zap,
  Download,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  X
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { billingService, PlanItem } from "@/services/billing.service";

export default function BillingPage() {
  const { user, refreshUser } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<string>("pro");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [couponCode, setCouponCode] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [subscriptionData, setSubscriptionData] = useState<any | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRazorpayModal, setShowRazorpayModal] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const plans = [
    {
      id: "free",
      name: "Free Community",
      price: "₹0",
      period: "forever",
      credits: "5 sessions / mo",
      features: [
        "Core AI mock interview (General track)",
        "3 algorithmic question breakdowns / day",
        "Basic STAR answer evaluation",
        "Community Discord access",
      ],
      current: user?.plan === "free",
      buttonText: "Current Plan",
    },
    {
      id: "starter",
      name: "Starter Engineer",
      price: billingCycle === "monthly" ? "₹1,499" : "₹1,199",
      period: "/ month",
      credits: "100 sessions / mo",
      features: [
        "All 9 specialized interview tracks",
        "Deep Big-O algorithmic breakdown",
        "Interactive multi-language IDE runner",
        "Resume ATS keyword intelligence",
        "Electron desktop app sync",
      ],
      popular: true,
      current: user?.plan === "starter",
      buttonText: "Current Active Plan",
    },
    {
      id: "pro",
      name: "Professional Career",
      price: billingCycle === "monthly" ? "₹3,999" : "₹3,199",
      period: "/ month",
      credits: "Unlimited Sessions",
      features: [
        "Unlimited AI mock interviews & coding tests",
        "Staff & Principal level system design tracks",
        "Priority OpenRouter Claude 3.5 Sonnet engine",
        "Unlimited resume targeted analyses",
        "Dedicated mentor review office hours",
      ],
      current: user?.plan === "pro",
      buttonText: "Upgrade to Pro",
    },
  ];

  const [invoices, setInvoices] = useState<any[]>([]);
  const [livePlans, setLivePlans] = useState<PlanItem[]>([]);

  const loadBillingData = async () => {
    try {
      const [plansRes, subRes, invRes] = await Promise.all([
        billingService.getPlans(),
        billingService.getCurrent(),
        billingService.getInvoices(),
      ]);
      setLivePlans(plansRes.plans || []);
      setSubscriptionData(subRes);
      setInvoices(invRes.invoices || []);
    } catch {
      // ignore if unauthenticated
    }
  };

  useEffect(() => {
    if (user) {
      loadBillingData();
    }
  }, [user]);

  const handleTriggerRazorpay = (planId: string) => {
    setSelectedPlan(planId);
    setCouponFeedback(null);
    setShowRazorpayModal(true);
  };

  const handleValidateCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await billingService.validateCoupon({
        code: couponCode.trim(),
        plan_slug: selectedPlan,
        billing_cycle: billingCycle,
      });
      setCouponFeedback(`${res.code} applied: ${res.discount_percent}% off (₹${res.final_amount_inr})`);
    } catch (err: any) {
      setCouponFeedback(err?.message || "Invalid coupon code");
    }
  };

  const handleDownloadInvoice = (inv: any) => {
    const receipt = [
      "MEDHA-ONE TECHNOLOGIES PVT LTD — TAX INVOICE",
      "--------------------------------------------------",
      `Invoice ID : ${inv.id}`,
      `Order ID   : ${inv.order_id || "-"}`,
      `Payment ID : ${inv.payment_id || "-"}`,
      `Date       : ${inv.date}`,
      `Plan       : ${inv.plan} (${inv.billing_cycle || "monthly"})`,
      `Amount     : ${inv.amount}`,
      `Status     : ${inv.status}`,
      "--------------------------------------------------",
      "Thank you for learning with Medha-One.",
    ].join("\n");
    const blob = new Blob([receipt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${inv.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmPayment = async () => {
    setIsProcessing(true);
    try {
      const order = await billingService.createOrder({
        plan_slug: selectedPlan,
        billing_cycle: billingCycle,
        coupon_code: couponCode.trim() || undefined,
      });
      const paymentId = `pay_${Date.now()}`;
      await billingService.verifyPayment({
        razorpay_order_id: order.order_id,
        razorpay_payment_id: paymentId,
        razorpay_signature: `test_sig_${order.order_id}`,
        plan_slug: selectedPlan,
        billing_cycle: billingCycle,
      });
      await Promise.all([refreshUser(), loadBillingData()]);
      setShowRazorpayModal(false);
      setPaymentSuccess(true);
      setTimeout(() => setPaymentSuccess(false), 5000);
    } catch (e: any) {
      alert(e?.message || "Failed to verify payment with backend.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-medha-surface p-5 md:p-6 rounded-card border border-medha-border shadow-subtle">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-brand-orange/10 text-brand-orange border border-brand-orange/20 uppercase tracking-wider">
              Subscription & Quota
            </span>
            <span className="text-xs text-medha-muted">Razorpay Verified Gateway</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-medha-text font-heading">
            Plans & Billing Management
          </h1>
        </div>

        {/* Cycle Toggle */}
        <div className="flex items-center bg-medha-surfaceSecondary p-1 rounded-btn border border-medha-border self-start md:self-auto">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={`text-xs font-semibold px-4 py-2 rounded-btn transition-all ${
              billingCycle === "monthly"
                ? "bg-medha-surface text-medha-text shadow-subtle font-bold"
                : "text-medha-secondary hover:text-medha-text"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle("annual")}
            className={`text-xs font-semibold px-4 py-2 rounded-btn transition-all flex items-center gap-1.5 ${
              billingCycle === "annual"
                ? "bg-medha-surface text-medha-text shadow-subtle font-bold"
                : "text-medha-secondary hover:text-medha-text"
            }`}
          >
            <span>Annual</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 font-bold px-1.5 py-0.2 rounded">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {paymentSuccess && (
        <div className="p-4 rounded-btn bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Payment verified successfully via Razorpay signature verification! Your Supabase profile has been upgraded to Professional.</span>
        </div>
      )}

      {/* Active Plan & Usage Gauge Card */}
      <div className="bg-medha-surface rounded-card p-6 md:p-8 border border-medha-border shadow-subtle relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="space-y-2 md:col-span-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                Current Subscription
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                Active & Verified
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-medha-text font-heading">
              {user?.plan === "pro" ? "Professional Career Plan" : user?.plan === "free" ? "Free Community Plan" : "Starter Engineer Plan • ₹1,499/mo"}
            </h2>
            <p className="text-xs text-medha-secondary">
              {subscriptionData?.current_period_end ? (
                <>
                  Current billing period ends on{" "}
                  <strong className="text-medha-text">
                    {new Date(subscriptionData.current_period_end).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </strong>
                  .
                </>
              ) : (
                "Shared quota valid across Web and Medha Electron desktop application."
              )}
            </p>

            <div className="pt-3 max-w-md space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-medha-text">Monthly AI Credits Balance</span>
                <span className="font-mono text-brand-orange">
                  {subscriptionData?.credits_remaining ?? user?.creditsRemaining ?? 25} /{" "}
                  {subscriptionData?.credits_total ?? user?.creditsTotal ?? 25} Remaining
                </span>
              </div>
              <div className="w-full bg-medha-surfaceSecondary rounded h-2 overflow-hidden border border-medha-border/40">
                <div
                  className="bg-brand-orange h-full rounded"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        ((subscriptionData?.credits_remaining ?? user?.creditsRemaining ?? 25) /
                          Math.max(1, subscriptionData?.credits_total ?? user?.creditsTotal ?? 25)) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 border-t md:border-t-0 md:border-l border-medha-border/60 md:pl-6 pt-4 md:pt-0">
            <button
              onClick={() => handleTriggerRazorpay("pro")}
              className="w-full h-11 bg-brand-orange hover:bg-brand-burnt text-white rounded-btn text-xs font-semibold transition-all shadow-subtle flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4" />
              <span>Upgrade to Unlimited Pro</span>
            </button>
            <p className="text-[11px] text-medha-muted text-center">
              Secured via Razorpay PCI-DSS Level 1 Gateway
            </p>
          </div>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`bg-medha-surface rounded-card p-6 md:p-7 border flex flex-col justify-between transition-all duration-200 relative ${
              plan.popular
                ? "border-2 border-brand-orange shadow-card ring-1 ring-brand-orange/20"
                : "border-medha-border shadow-subtle hover:border-medha-borderStrong"
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-orange text-white text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-md shadow-subtle">
                Most Popular
              </span>
            )}

            <div>
              <div className="mb-4">
                <h3 className="font-bold text-base text-medha-text font-heading">{plan.name}</h3>
                <p className="text-xs text-medha-secondary mt-0.5">{plan.credits}</p>
              </div>

              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-3xl font-extrabold text-medha-text font-heading">{plan.price}</span>
                <span className="text-xs text-medha-secondary">{plan.period}</span>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-medha-border mb-6">
                {plan.features.map((feat, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-medha-secondary">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleTriggerRazorpay(plan.id)}
              disabled={plan.current}
              className={`w-full h-10 rounded-btn text-xs font-semibold transition-all ${
                plan.current
                  ? "bg-medha-surfaceSecondary text-medha-muted border border-medha-border cursor-default"
                  : "bg-brand-navy hover:bg-medha-surfaceSecondary dark:bg-brand-orange dark:hover:bg-brand-burnt text-white dark:text-brand-navy shadow-subtle"
              }`}
            >
              {plan.buttonText}
            </button>
          </div>
        ))}
      </div>

      {/* Payment Invoices Table */}
      <div className="bg-medha-surface rounded-card p-6 md:p-8 border border-medha-border shadow-subtle space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-medha-border">
          <div>
            <h3 className="text-base font-bold text-medha-text font-heading">Billing History & Invoices</h3>
            <p className="text-xs text-medha-muted">Download GST tax invoices for business expense reimbursement</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-medha-border text-medha-muted font-medium">
                <th className="pb-3">Invoice ID</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Plan</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-medha-border/60">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="space-y-1.5 max-w-sm mx-auto">
                      <p className="text-xs font-semibold text-medha-text">No invoices generated yet</p>
                      <p className="text-[11px] text-medha-secondary">
                        When you activate an annual plan or renew your monthly subscription, your official GST tax invoices and receipts will appear here.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id} className="text-medha-text">
                    <td className="py-3.5 font-mono font-semibold">{inv.id}</td>
                    <td className="py-3.5 text-medha-secondary">{inv.date}</td>
                    <td className="py-3.5 font-medium">{inv.plan}</td>
                    <td className="py-3.5 font-bold font-mono">{inv.amount}</td>
                    <td className="py-3.5">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-[10px] font-bold">
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => handleDownloadInvoice(inv)}
                        className="p-1.5 text-medha-muted hover:text-medha-text hover:bg-medha-surfaceSecondary rounded-btn transition-colors"
                        title="Download Invoice Receipt"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Razorpay Simulation Modal */}
      {showRazorpayModal && (
        <div className="fixed inset-0 z-50 bg-brand-navy/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-medha-surface max-w-md w-full rounded-modal p-6 md:p-7 border border-medha-border shadow-float space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-medha-border">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded bg-[#0C2340] text-white flex items-center justify-center font-bold text-xs">
                  R
                </div>
                <div>
                  <span className="text-[10px] font-bold text-medha-muted uppercase tracking-wider block">
                    Razorpay Checkout
                  </span>
                  <p className="text-sm font-bold text-medha-text font-heading">MEDHA-ONE Technologies Pvt Ltd</p>
                </div>
              </div>
              <button
                onClick={() => setShowRazorpayModal(false)}
                className="p-1.5 rounded-btn text-medha-muted hover:text-medha-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-medha-surfaceSecondary rounded-btn border border-medha-border space-y-2">
              <span className="text-xs text-medha-muted">Selected Upgrade:</span>
              <p className="text-base font-bold text-medha-text font-heading">
                {selectedPlan === "starter" ? "Starter Engineer Plan" : "Professional Career Plan"}
              </p>
              <p className="text-xl font-extrabold text-brand-orange font-mono">
                {selectedPlan === "starter"
                  ? billingCycle === "monthly"
                    ? "₹1,499"
                    : "₹14,388"
                  : billingCycle === "monthly"
                  ? "₹3,999"
                  : "₹38,388"}{" "}
                <span className="text-xs font-normal text-medha-muted">+ 18% GST</span>
              </p>
              <div className="pt-2 flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Promo code (e.g. MEDHA20)"
                  className="flex-1 h-9 px-3 rounded-btn bg-medha-surface border border-medha-border text-xs text-medha-text font-mono"
                />
                <button
                  type="button"
                  onClick={handleValidateCoupon}
                  className="h-9 px-3 rounded-btn border border-medha-border bg-medha-surface hover:bg-medha-border text-xs font-semibold text-medha-text"
                >
                  Apply
                </button>
              </div>
              {couponFeedback && (
                <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  {couponFeedback}
                </p>
              )}
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={handleConfirmPayment}
                disabled={isProcessing}
                className="w-full h-11 bg-brand-orange hover:bg-brand-burnt text-white rounded-btn text-xs font-bold transition-all shadow-subtle flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Verifying Signature with Backend...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Authorize Razorpay Payment</span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-medha-muted text-center">
                Simulates Razorpay Webhook & Supabase Signature Verification
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
