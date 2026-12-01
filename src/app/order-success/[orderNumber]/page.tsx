import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Download, Package, ArrowRight, Printer } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/StorefrontShell";
import { PaymentProofSubmitter } from "@/components/PaymentProofSubmitter";
import { formatMoney, type CurrencyCode } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: {
        include: {
          product: { select: { isDigital: true, digitalFileUrl: true } },
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const currency: CurrencyCode = "BDT";

  return (
    <StorefrontShell>
      <section className="py-16">
        <div className="velora-container max-w-2xl">
          <div className="rounded-xl border border-[#ececec] bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--primary-color)]">
              Order Confirmed
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#040404] sm:text-3xl">
              Thank you, {order.customerName}!
            </h1>
            <p className="mt-2 text-sm text-[#686666]">
              Your order{" "}
              <strong className="text-[#040404]">{order.orderNumber}</strong>{" "}
              has been placed and is now being prepared.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-lg bg-[#f8f8f8] p-4 text-left text-xs sm:grid-cols-4">
              <div>
                <p className="text-[#686666]">Order ID</p>
                <p className="mt-0.5 font-bold text-[#040404]">
                  {order.orderNumber}
                </p>
              </div>
              <div>
                <p className="text-[#686666]">Payment</p>
                <p className="mt-0.5 font-bold text-[#040404]">
                  {order.paymentMethod} ({order.paymentStatus})
                </p>
              </div>
              <div>
                <p className="text-[#686666]">Status</p>
                <p className="mt-0.5 font-bold text-emerald-700">
                  {order.orderStatus}
                </p>
              </div>
              <div>
                <p className="text-[#686666]">Total</p>
                <p className="mt-0.5 font-bold text-[var(--primary-color)]">
                  {formatMoney(order.totalUsd, currency, order.exchangeRate)}
                </p>
              </div>
            </div>

            <div className="mt-6 divide-y divide-[#f0f0f0] border-t border-[#ececec] text-left">
              {order.items.map((item) => {
                let addOns: string[] = [];
                try {
                  addOns = item.selectedAddOns ? JSON.parse(item.selectedAddOns) : [];
                } catch {
                  addOns = [];
                }
                return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="h-11 w-11 rounded bg-[#f6f6f6] object-contain p-1"
                    />
                    <div>
                      <p className="font-medium text-[#040404]">
                        {item.productName} × {item.quantity}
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
                      {item.product?.isDigital && item.product?.digitalFileUrl && (
                        <a
                          href={item.product.digitalFileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 rounded bg-[#576335]/10 px-2 py-0.5 text-[11px] font-bold text-[#576335] hover:bg-[#576335] hover:text-white"
                        >
                          <Download className="h-3 w-3" />
                          Download Digital File
                        </a>
                      )}
                    </div>
                  </div>
                  <span className="font-semibold">
                    {formatMoney(
                      item.totalPriceUsd,
                      currency,
                      order.exchangeRate
                    )}
                  </span>
                </div>
                );
              })}
            </div>

            {order.paymentMethod !== "COD" && (
              <PaymentProofSubmitter
                orderNumber={order.orderNumber}
                customerEmail={order.customerEmail}
                paymentMethod={order.paymentMethod}
                initialTxId={order.paymentTxId}
                initialProofUrl={order.paymentProofUrl}
              />
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/invoice/${order.orderNumber}`}
                className="inline-flex items-center gap-2 rounded-md bg-[var(--primary-color)] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
              >
                <Printer className="h-4 w-4" />
                PDF Invoice
              </Link>
              <Link
                href={`/track-order?orderNumber=${order.orderNumber}`}
                className="inline-flex items-center gap-2 rounded-md bg-[#040404] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-neutral-800"
              >
                <Package className="h-4 w-4" />
                Track This Order
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-md border border-[#e0e0e0] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#040404] hover:border-[#040404]"
              >
                Continue Shopping
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
