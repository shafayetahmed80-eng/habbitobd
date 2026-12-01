import { PolicyPageClient } from "@/components/PolicyPageClient";

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageClient
      title="Privacy Policy"
      updatedDate="November 2026"
      intro="{BRAND} respects your privacy and keeps your personal order details, addresses, and payment confirmations strictly protected."
      sections={[
        {
          heading: "Information We Collect",
          body: "We collect only the details needed to fulfill your orders smoothly: your name, delivery address, phone number, email, and chosen payment transaction ID or screenshot.",
        },
        {
          heading: "Cookies & Local Storage",
          body: "Essential browser storage keeps your shopping bag, language preference (EN/বাংলা), wishlist, and compare list intact between visits.",
        },
        {
          heading: "Order Verification & Security",
          body: "Passwords are stored using cryptographic hashing and sensitive session cookies are HTTP-only. We never sell or rent customer contact records to third parties.",
        },
        {
          heading: "Your Choices & Support",
          body: "You can update your profile, edit or delete saved addresses, or request account assistance anytime by emailing {EMAIL} or visiting {ADDRESS}.",
        },
      ]}
    />
  );
}
