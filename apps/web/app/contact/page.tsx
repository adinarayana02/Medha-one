"use client";

import React, { useState } from "react";
import { notificationService } from "@/services/notification.service";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Mail, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Technical Platform Support");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setIsSubmitting(true);
    setError(null);

    const payload = {
      name: name.trim(),
      email: email.trim(),
      subject,
      message: message.trim(),
    };

    try {
      await notificationService.submitContact(payload);
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || "Failed to send message.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-24 bg-medha-bg text-medha-text min-h-screen">
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <Badge variant="orange" size="md">
            Direct Engineering Desk
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-medha-text font-heading tracking-tight">
            Contact MEDHA-ONE
          </h1>
          <p className="text-sm sm:text-base text-medha-secondary leading-relaxed">
            Have questions about enterprise deployments, academic cohorts, or technical platform capabilities? Our team is here to assist.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Contact Cards (5 cols) */}
          <div className="md:col-span-5 space-y-4">
            <div className="p-6 rounded-card bg-medha-surface border border-medha-border shadow-subtle space-y-3">
              <div className="w-9 h-9 rounded-btn bg-brand-orange/10 flex items-center justify-center text-brand-orange">
                <Mail className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-medha-text font-heading">Direct Inquiries</h3>
              <p className="text-xs text-medha-secondary">
                For partnerships, account questions, and security reporting:
              </p>
              <p className="font-mono text-xs font-semibold text-brand-orange">
                thotaadinarayana02@gmail.com
              </p>
            </div>

            <div className="p-6 rounded-card bg-medha-surface border border-medha-border shadow-subtle space-y-3">
              <div className="w-9 h-9 rounded-btn bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-medha-text font-heading">Response SLA</h3>
              <p className="text-xs text-medha-secondary leading-relaxed">
                Standard inquiries are addressed within <strong className="text-medha-text">24 hours</strong>. Pro subscribers receive priority 4-hour desk routing.
              </p>
            </div>
          </div>

          {/* Right Column: Form (7 cols) */}
          <div className="md:col-span-7">
            <div className="p-8 rounded-card bg-medha-surface border border-medha-border shadow-subtle">
              {submitted ? (
                <div className="text-center py-8 space-y-4 animate-in fade-in">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-medha-text font-heading">Message Transmitted</h3>
                  <p className="text-xs text-medha-secondary leading-relaxed max-w-sm mx-auto">
                    Thank you, <strong>{name}</strong>. Your message has been sent directly to <strong>thotaadinarayana02@gmail.com</strong>. We will review your inquiry and follow up at <strong>{email}</strong> shortly.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage("");
                    }}
                  >
                    Send another inquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="Full Name"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />

                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-medha-text">Inquiry Category</label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full h-[46px] rounded-btn bg-medha-surface border border-medha-border text-sm text-medha-text px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange"
                    >
                      <option value="Technical Support">Technical Platform Support</option>
                      <option value="Enterprise Cohorts">Enterprise & Cohort Licensing</option>
                      <option value="Desktop App Sync">Desktop Electron Sync Question</option>
                      <option value="Billing & Invoicing">Billing & Invoicing</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-medha-text">Message or Technical Context</label>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please detail your question or technical requirements..."
                      className="w-full p-3.5 rounded-btn bg-medha-surface border border-medha-border text-sm text-medha-text placeholder:text-medha-muted focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange resize-none"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isSubmitting}
                    className="w-full"
                  >
                    Transmit Message
                  </Button>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
