import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Package, Phone, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/store-queries";
import { formatMoney, type CurrencyCode } from "@/lib/currency";
import { PrintInvoiceButton } from "@/components/PrintInvoiceButton";

export const dynamic = "force-dynamic";

export default async function ShippingLabelPage({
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
  const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const isPaid = order.paymentStatus === "PAID";

  return (
    <div className="min-h-screen bg-[#f4f4f4] py-8 print:bg-white print:py-0">
      {/* Action Bar (Hidden on Print) */}
      <div className="mx-auto mb-6 flex max-w-xl flex-wrap items-center justify-between gap-3 px-4 print:hidden">
        <div className="flex items-center gap-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#686666] hover:text-[#040404]"
          >
            <ArrowLeft className="h-4 w-4" />
            Admin
          </Link>
          <Link
            href={`/invoice/${order.orderNumber}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#686666] hover:text-[#040404]"
          >
            <FileText className="h-3.5 w-3.5" />
            View Invoice
          </Link>
        </div>
        <PrintInvoiceButton label="Print 4x6 Shipping Label" />
      </div>

      {/* 4x6 Thermal Courier Label Card */}
      <div className="mx-auto w-full max-w-[420px] rounded-xl border-2 border-[#040404] bg-white p-5 shadow-sm print:max-w-[4in] print:rounded-none print:border-2 print:p-4 print:shadow-none">
        {/* Top Courier & Brand Strip */}
        <div className="flex items-start justify-between border-b-2 border-[#040404] pb-3">
          <div>
            <p className="text-xl font-black tracking-tight text-[#040404]">
              {settings.brandName.toUpperCase()}
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#686666]">
              Courier Waybill / Parcel Label
            </p>
          </div>
          <div className="text-right">
            <span className="inline-block rounded bg-[#040404] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              {order.shippingMethod || "Standard"}
            </span>
            <p className="mt-1 text-[10px] text-[#686666]">
              {new Date(order.createdAt).toLocaleDateString("en-GB")}
            </p>
          </div>
        </div>

        {/* Sender (FROM) */}
        <div className="border-b border-dashed border-[#cccccc] py-2.5 text-[11px] leading-snug text-[#444444]">
          <p className="text-[9px] font-bold uppercase tracking-widest text-[#888888]">
            FROM (MERCHANT / RETURN ADDRESS)
          </p>
          <p className="font-bold text-[#040404]">{settings.brandName}</p>
          <p>{settings.address}</p>
          <p>Hotline: {settings.hotline}</p>
        </div>

        {/* Recipient (TO) */}
        <div className="border-b-2 border-[#040404] py-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#686666]">
              SHIP TO (CONSIGNEE)
            </p>
            <span className="rounded border border-[#040404] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#040404]">
              {order.shippingDistrict}
            </span>
          </div>
          <p className="mt-1 text-base font-black text-[#040404]">
            {order.customerName}
          </p>
          <p className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#222222]">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#040404]" />
            <span>
              {order.shippingAddress}, {order.shippingCity},{" "}
              {order.shippingDistrict}
              {order.shippingPostal ? ` - ${order.shippingPostal}` : ""}
            </span>
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm font-extrabold text-[#040404]">
            <Phone className="h-3.5 w-3.5" />
            <span>{order.customerPhone}</span>
          </p>
        </div>

        {/* Payment / COD Collection Box */}
        <div
          className={`my-3 flex items-center justify-between rounded border-2 px-3 py-2.5 ${
            isPaid
              ? "border-emerald-700 bg-emerald-50 text-emerald-900"
              : "border-[#040404] bg-[#f8f5ef] text-[#040404]"
          }`}
        >
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wider opacity-80">
              Payment Instructions ({order.paymentMethod})
            </p>
            <p className="text-xs font-extrabold uppercase">
              {isPaid ? "PREPAID — DO NOT COLLECT CASH" : "CASH ON DELIVERY (COD)"}
            </p>
          </div>
          <div className="text-right">
            {isPaid ? (
              <span className="inline-block rounded bg-emerald-700 px-2.5 py-1 text-xs font-black uppercase tracking-wider text-white">
                PAID
              </span>
            ) : (
              <div>
                <p className="text-[9px] font-bold uppercase text-[#686666]">
                  COLLECT AMOUNT
                </p>
                <p className="text-base font-black text-[var(--primary-color)]">
                  {formatMoney(order.totalUsd, currency, order.exchangeRate)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Contents */}
        <div className="border-t border-dashed border-[#cccccc] py-2.5 text-[11px]">
          <div className="mb-1 flex items-center justify-between font-bold text-[#040404]">
            <span className="inline-flex items-center gap-1 uppercase tracking-wider text-[10px]">
              <Package className="h-3 w-3" /> Contents ({totalUnits} items)
            </span>
            <span className="text-[10px] text-[#686666]">
              Status: {order.orderStatus}
            </span>
          </div>
          <ul className="space-y-0.5 text-[#333333]">
            {order.items.map((item) => (
              <li key={item.id} className="truncate">
                • {item.quantity}× {item.productName}
                {(item.selectedColor || item.selectedSize) &&
                  ` (${[item.selectedColor, item.selectedSize]
                    .filter(Boolean)
                    .join(" / ")})`}
              </li>
            ))}
          </ul>
          {(order.trackingNote || order.notes) && (
            <p className="mt-1.5 rounded bg-[#f4f4f4] px-2 py-1 text-[10px] text-[#444444]">
              Note: {order.trackingNote || order.notes}
            </p>
          )}
        </div>

        {/* Barcode / Order Number Footer */}
        <div className="mt-2 border-t-2 border-[#040404] pt-3 text-center">
          <div
            aria-hidden="true"
            className="mx-auto mb-1.5 flex h-9 max-w-[260px] items-stretch justify-between gap-[2px]"
          >
            {order.orderNumber.split("").map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                className="bg-[#040404]"
                style={{
                  width: `${((ch.charCodeAt(0) + idx) % 3) + 1}px`,
                }}
              />
            ))}
            {order.orderNumber.split("").map((ch, idx) => (
              <span
                key={`b-${ch}-${idx}`}
                className="bg-[#040404]"
                style={{
                  width: `${((ch.charCodeAt(0) * 2 + idx) % 4) + 1}px`,
                }}
              />
            ))}
          </div>
          <p className="font-mono text-sm font-black tracking-[0.2em] text-[#040404]">
            {order.orderNumber}
          </p>
          {order.paymentTxId && (
            <p className="mt-0.5 text-[10px] text-[#686666]">
              TxID: {order.paymentTxId}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
