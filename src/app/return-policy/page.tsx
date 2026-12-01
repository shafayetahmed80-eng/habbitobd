import { PolicyPageClient } from "@/components/PolicyPageClient";

export default function ReturnPolicyPage() {
  return (
    <PolicyPageClient
      title="Return & Refund Policy"
      updatedDate="November 2026"
      intro="{BRAND} stands behind every handcrafted piece. If something arrives damaged, defective, or incorrect, our 14-day return policy covers you."
      sections={[
        {
          heading: "Eligibility Window",
          body: "Return or exchange requests may be submitted within 14 days of order delivery directly from your My Account page once an order reaches DELIVERED status.",
        },
        {
          heading: "Condition Requirements",
          body: "Items must be unused, unwashed, and returned in original packaging with accessories included. Damaged-in-transit items qualify for free replacement.",
        },
        {
          heading: "Refund Processing",
          body: "Once approved and inspected, refunds are issued back to your bKash, Nagad, or original payment channel within 3–5 business days.",
        },
        {
          heading: "Return Desk Contact",
          body: "Need help tracking a return? Email {EMAIL} with your return reference number or call {HOTLINE}.",
        },
      ]}
    />
  );
}
