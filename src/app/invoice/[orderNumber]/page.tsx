import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/store-queries";
import { formatMoney, type CurrencyCode } from "@/lib/currency";
import { PrintInvoiceButton } from "@/components/PrintInvoiceButton";

export const dynamic = "force-dynamic";

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  const [settings, order] = await Promise.all([
    getStoreSettings(),
    prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    }),
  ]);

  if (!order) {
    notFound();
  }

  const currency: CurrencyCode = "BDT";

  return (
    <div className="min-h-screen bg-[#f4f4f4] py-8 print:bg-white print:py-0">
      {/* Action Bar (Hidden in Print / PDF) */}
      <div className="mx-auto mb-6 flex max-w-3xl items-center justify-between px-4 print:hidden">
        <Link
          href={`/order-success/${order.orderNumber}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#686666] hover:text-[#040404]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Order
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/shipping-label/${order.orderNumber}`}
            className="rounded-md border border-[#d9d9d9] bg-white px-4 py-2 text-xs font-semibold text-[#040404] transition hover:bg-[#f8f8f8]"
          >
            Shipping Label
          </Link>
          <PrintInvoiceButton />
        </div>
      </div>

      {/* Printable A4 Sheet */}
      <div className="mx-auto max-w-3xl rounded-xl border border-[#e5e5e5] bg-white p-8 shadow-sm sm:p-12 print:max-w-none print:rounded-none print:border-0 print:p-6 print:shadow-none">
        {/* Top Header */}
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#e5e5e5] pb-8">
          <div>
            <p className="text-3xl font-bold tracking-tight text-[#040404]">
              {settings.brandName.toLowerCase()}
              <span className="text-[var(--primary-color)]">.</span>
            </p>
            <p className="mt-1 text-xs font-medium text-[#686666]">
              {settings.brandTagline}
            </p>
            <p className="mt-3 text-xs text-[#686666]">{settings.address}</p>
            <p className="text-xs text-[#686666]">
              {settings.hotline} · {settings.email}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <h1 className="text-2xl font-bold uppercase tracking-widest text-[#040404]">
              Invoice
            </h1>
            <p className="mt-1 text-sm font-bold text-[var(--primary-color)]">
              #{order.orderNumber}
            </p>
            <p className="mt-1 text-xs text-[#686666]">
              Date: {new Date(order.createdAt).toLocaleDateString("en-GB")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2 sm:justify-end">
              <span className="rounded bg-[#f3eee7] px-2.5 py-0.5 text-[11px] font-bold text-[#040404]">
                Order: {order.orderStatus}
              </span>
              <span
                className={`rounded px-2.5 py-0.5 text-[11px] font-bold ${
                  order.paymentStatus === "PAID"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {order.paymentMethod}: {order.paymentStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Billing / Shipping */}
        <div className="grid grid-cols-1 gap-6 border-b border-[#e5e5e5] py-6 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#999999]">
              Billed &amp; Shipped To
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#040404]">
              {order.customerName}
            </p>
            <p className="mt-0.5 text-xs text-[#686666]">
              {order.shippingAddress}
            </p>
            <p className="text-xs text-[#686666]">
              {order.shippingCity}, {order.shippingDistrict}
              {order.shippingPostal ? ` - ${order.shippingPostal}` : ""}
            </p>
            <p className="mt-1.5 text-xs text-[#040404]">
              Phone: {order.customerPhone}
            </p>
            <p className="text-xs text-[#686666]">
              Email: {order.customerEmail}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#999999]">
              Order Details
            </p>
            <p className="mt-1.5 text-xs text-[#686666]">
              Currency:{" "}
              <strong className="text-[#040404]">Bangladeshi Taka (BDT ৳)</strong>
            </p>
            <p className="mt-1 text-xs text-[#686666]">
              Shipping Method:{" "}
              <strong className="text-[#040404]">
                {order.shippingMethod || "Standard"}
              </strong>
            </p>
            {order.paymentTxId && (
              <p className="mt-1 text-xs text-[#686666]">
                Payment TxID:{" "}
                <strong className="font-mono text-[#040404]">
                  {order.paymentTxId}
                </strong>
              </p>
            )}
            {order.couponCode && (
              <p className="mt-1 text-xs text-[#686666]">
                Promo Code:{" "}
                <strong className="text-[#040404]">{order.couponCode}</strong>
              </p>
            )}
            {order.trackingNote && (
              <p className="mt-1 text-xs text-[#686666]">
                Courier Note:{" "}
                <strong className="text-[#040404]">{order.trackingNote}</strong>
              </p>
            )}
            {order.notes && (
              <p className="mt-1 text-xs text-[#686666]">
                Customer Note: {order.notes}
              </p>
            )}
          </div>
        </div>

        {/* Items Table */}
        <div className="py-6">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#e5e5e5] text-xs font-bold uppercase tracking-wider text-[#686666]">
                <th className="py-3">#</th>
                <th className="py-3">Item Description</th>
                <th className="py-3 text-center">Qty</th>
                <th className="py-3 text-right">Unit Price</th>
                <th className="py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2f2f2]">
              {order.items.map((item, idx) => {
                let addOns: string[] = [];
                try {
                  addOns = item.selectedAddOns ? JSON.parse(item.selectedAddOns) : [];
                } catch {
                  addOns = [];
                }
                return (
                <tr key={item.id}>
                  <td className="py-3.5 text-xs text-[#999999]">{idx + 1}</td>
                  <td className="py-3.5">
                    <p className="font-semibold text-[#040404]">
                      {item.productName}
                    </p>
                    {(item.selectedColor || item.selectedSize) && (
                      <p className="text-xs text-[#686666]">
                        {[item.selectedColor, item.selectedSize]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    {addOns.length > 0 && (
                      <p className="text-[11px] font-medium text-[#576335]">
                        + {addOns.join(", ")}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 text-center font-medium">
                    {item.quantity}
                  </td>
                  <td className="py-3.5 text-right text-[#686666]">
                    {formatMoney(item.unitPriceUsd, currency, order.exchangeRate)}
                  </td>
                  <td className="py-3.5 text-right font-semibold text-[#040404]">
                    {formatMoney(
                      item.totalPriceUsd,
                      currency,
                      order.exchangeRate
                    )}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end border-t border-[#e5e5e5] pt-6">
          <div className="w-full max-w-xs space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#686666]">Subtotal</span>
              <span className="font-semibold">
                {formatMoney(order.subtotalUsd, currency, order.exchangeRate)}
              </span>
            </div>
            {order.discountUsd > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({order.couponCode || "Promo"})</span>
                <span>
                  -{formatMoney(order.discountUsd, currency, order.exchangeRate)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#686666]">
                Shipping ({order.shippingMethod || "Standard"})
              </span>
              <span className="font-semibold">
                {order.shippingUsd === 0
                  ? "FREE"
                  : formatMoney(order.shippingUsd, currency, order.exchangeRate)}
              </span>
            </div>
            {order.taxUsd > 0 && (
              <div className="flex justify-between">
                <span className="text-[#686666]">Tax / VAT</span>
                <span className="font-semibold">
                  {formatMoney(order.taxUsd, currency, order.exchangeRate)}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#040404] pt-3 text-base font-bold text-[#040404]">
              <span>Grand Total</span>
              <span className="text-[var(--primary-color)]">
                {formatMoney(order.totalUsd, currency, order.exchangeRate)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[#f0f0f0] pt-5 text-center text-xs text-[#999999]">
          Thank you for shopping with {settings.brandName}. {settings.copyrightText}
        </div>
      </div>
    </div>
  );
}
