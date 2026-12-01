"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function ContactPage() {
  const { settings, notify } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      if (res.ok) {
        notify("Message sent! We will reply shortly.");
        setName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      } else {
        const data = await res.json();
        notify(data.error || "Failed to send message.", "error");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb title="Contact Us" />
        <section className="py-12">
          <div className="velora-container">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-5">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary-color)]">
                    Get In Touch
                  </span>
                  <h2 className="mt-1 text-2xl font-bold text-[#040404]">
                    We&apos;d love to hear from you
                  </h2>
                  <p className="mt-2 text-sm text-[#686666]">
                    Questions about sizing, bulk gifting, or your order? Reach
                    our support desk directly.
                  </p>
                </div>

                <div className="space-y-4 rounded-xl border border-[#ececec] bg-[#f8f8f8] p-6 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 text-[var(--primary-color)]" />
                    <div>
                      <p className="font-semibold text-[#040404]">Storefront Address</p>
                      <p className="text-[#686666]">{settings.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-5 w-5 text-[var(--primary-color)]" />
                    <div>
                      <p className="font-semibold text-[#040404]">Hotline</p>
                      <p className="text-[#686666]">{settings.hotline}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 text-[var(--primary-color)]" />
                    <div>
                      <p className="font-semibold text-[#040404]">Email</p>
                      <p className="text-[#686666]">{settings.email}</p>
                    </div>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                className="rounded-xl border border-[#ececec] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7"
              >
                <h3 className="mb-5 text-lg font-bold text-[#040404]">
                  Send a Direct Message
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name *"
                    className="h-11 rounded-md border border-[#e0e0e0] px-4 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address *"
                    className="h-11 rounded-md border border-[#e0e0e0] px-4 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="h-11 rounded-md border border-[#e0e0e0] px-4 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Subject *"
                    className="h-11 rounded-md border border-[#e0e0e0] px-4 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                  />
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message *"
                    className="rounded-md border border-[#e0e0e0] p-4 text-sm focus:border-[var(--primary-color)] focus:outline-none sm:col-span-2"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="mt-5 inline-flex items-center gap-2 rounded-md bg-[var(--primary-color)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sending ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
