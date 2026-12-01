import { PolicyPageClient } from "@/components/PolicyPageClient";

export default function TermsPage() {
  return (
    <PolicyPageClient
      title="Terms & Conditions"
      updatedDate="November 2026"
      intro="By browsing or placing an order on {BRAND}, you agree to these clear terms governing pricing, delivery across Bangladesh, and product care."
      sections={[
        {
          heading: "Pricing in Bangladeshi Taka (৳)",
          body: "All product prices are displayed exclusively in Bangladeshi Taka (BDT ৳) with delivery calculations shown clearly at checkout before confirming your order.",
        },
        {
          heading: "Order Acceptance & Fulfillment",
          body: "All orders remain subject to stock availability. Once confirmed by {BRAND}, tracking updates and invoices remain accessible under Track Order and My Account.",
        },
        {
          heading: "Delivery Zones & Cash on Delivery",
          body: "Delivery times vary by district (typically 24–48 hours inside Dhaka and 2–5 business days nationwide). Accurate phone numbers ensure smooth courier handover.",
        },
        {
          heading: "Store Contact",
          body: "For any order modifications or business inquiries, reach us at {EMAIL} or {HOTLINE} ({ADDRESS}).",
        },
      ]}
    />
  );
}
