"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Camera,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
  User,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";
import { formatMoney, type CurrencyCode } from "@/lib/currency";
import { BD_DIVISIONS } from "@/lib/bd-districts";

interface OrderRow {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  currency: string;
  exchangeRate: number;
  totalUsd: number;
  createdAt: string;
  items: { id: string; productName: string; quantity: number }[];
}

interface AddressRow {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  district: string;
  postalCode: string | null;
  isDefault: boolean;
}

interface ReturnRow {
  id: string;
  returnNumber: string;
  reason: string;
  notes: string | null;
  refundUsd: number;
  status: string;
  adminNote: string | null;
  createdAt: string;
  order?: {
    orderNumber: string;
    currency: string;
    exchangeRate: number;
  };
}

interface AccountReviewRow {
  id: string;
  rating: number;
  comment: string;
  ownerReply: string | null;
  createdAt: string;
  product: { name: string; slug: string; primaryImage: string };
}

export default function AccountPage() {
  const router = useRouter();
  const { user, settings, refreshUser, logout, notify } = useStore();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [addresses, setAddresses] = useState<AddressRow[]>([]);
  const [returns, setReturns] = useState<ReturnRow[]>([]);
  const [myReviews, setMyReviews] = useState<AccountReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [currPass, setCurrPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [savingPass, setSavingPass] = useState(false);

  const [showAddAddr, setShowAddAddr] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("Dhaka");
  const [addrDistrict, setAddrDistrict] = useState("Dhaka");
  const [addrPostal, setAddrPostal] = useState("");
  const [addrDefault, setAddrDefault] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);

  const [returnTargetOrder, setReturnTargetOrder] = useState<string | null>(
    null
  );
  const [returnReason, setReturnReason] = useState("Damaged / Defective Item");
  const [returnNotes, setReturnNotes] = useState("");
  const [submittingReturn, setSubmittingReturn] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || "");
      setAddrName((prev) => prev || user.name);
      setAddrPhone((prev) => prev || user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    Promise.all([
      fetch("/api/orders").then((r) => (r.ok ? r.json() : { orders: [] })),
      fetch("/api/account/addresses").then((r) =>
        r.ok ? r.json() : { addresses: [] }
      ),
      fetch("/api/returns").then((r) => (r.ok ? r.json() : { returns: [] })),
      fetch("/api/account/reviews").then((r) =>
        r.ok ? r.json() : { reviews: [] }
      ),
    ])
      .then(([ord, addr, ret, rev]) => {
        setOrders(ord.orders ?? []);
        setAddresses(addr.addresses ?? []);
        setReturns(ret.returns ?? []);
        setMyReviews(rev.reviews ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  function startEditAddress(addr: AddressRow) {
    setEditingAddrId(addr.id);
    setAddrLabel(addr.label);
    setAddrName(addr.fullName);
    setAddrPhone(addr.phone);
    setAddrStreet(addr.street);
    setAddrCity(addr.city);
    setAddrDistrict(addr.district);
    setAddrPostal(addr.postalCode || "");
    setAddrDefault(addr.isDefault);
    setShowAddAddr(true);
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/account/avatar", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        await refreshUser();
        notify("Profile photo updated!");
      } else {
        notify(data.error || "Upload failed.", "error");
      }
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPass(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: currPass,
          newPassword: newPass,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCurrPass("");
        setNewPass("");
        notify("Password changed successfully!");
      } else {
        notify(data.error || "Failed to change password.", "error");
      }
    } finally {
      setSavingPass(false);
    }
  }

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const method = editingAddrId ? "PATCH" : "POST";
      const res = await fetch("/api/account/addresses", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingAddrId ? { id: editingAddrId } : {}),
          label: addrLabel,
          fullName: addrName,
          phone: addrPhone,
          street: addrStreet,
          city: addrCity,
          district: addrDistrict,
          postalCode: addrPostal || undefined,
          isDefault: addrDefault,
        }),
      });
      const data = await res.json();
      if (res.ok && data.address) {
        setAddresses((prev) => {
          const base = editingAddrId
            ? prev.map((a) => (a.id === editingAddrId ? data.address : a))
            : [...prev, data.address];
          return addrDefault
            ? base.map((a) => ({ ...a, isDefault: a.id === data.address.id }))
            : base;
        });
        setShowAddAddr(false);
        setEditingAddrId(null);
        setAddrStreet("");
        setAddrPostal("");
        notify(editingAddrId ? "Address updated!" : "Address saved!");
      } else {
        notify(data.error || "Failed to save address.", "error");
      }
    } finally {
      setSavingAddr(false);
    }
  }

  async function handleDeleteAddress(id: string) {
    const res = await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      notify("Address removed.");
    }
  }

  async function handleSubmitReturn(e: React.FormEvent) {
    e.preventDefault();
    if (!returnTargetOrder) return;
    setSubmittingReturn(true);
    try {
      const res = await fetch("/api/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: returnTargetOrder,
          reason: returnReason,
          notes: returnNotes || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.returnRequest) {
        const retRes = await fetch("/api/returns");
        if (retRes.ok) {
          const rd = await retRes.json();
          setReturns(rd.returns ?? []);
        }
        setReturnTargetOrder(null);
        setReturnNotes("");
        notify("Return request submitted!");
      } else {
        notify(data.error || "Could not submit return.", "error");
      }
    } finally {
      setSubmittingReturn(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      if (res.ok) {
        await refreshUser();
        notify("Profile updated!");
      } else {
        notify("Could not update profile.", "error");
      }
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleCancelOrder(orderId: string) {
    if (!confirm("Are you sure you want to cancel this order?")) return;
    const res = await fetch("/api/account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, orderStatus: "CANCELLED" } : o
        )
      );
      notify("Order cancelled and stock restored.", "info");
    } else {
      notify(data.error || "Cannot cancel this order.", "error");
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb title="My Account" />
        <section className="py-12">
          <div className="velora-container">
            {!user ? (
              <div className="mx-auto max-w-md rounded-xl border border-[#ececec] bg-white p-8 text-center">
                <User className="mx-auto mb-3 h-10 w-10 text-[#999999]" />
                <h2 className="text-lg font-bold">Sign in to view your orders</h2>
                <p className="mt-1 text-sm text-[#686666]">
                  Access your order history, saved details, and owner controls.
                </p>
                <div className="mt-5 flex justify-center gap-3">
                  <Link
                    href="/login"
                    className="rounded-md bg-[var(--primary-color)] px-5 py-2.5 text-xs font-semibold uppercase text-white"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-md border border-[#e0e0e0] px-5 py-2.5 text-xs font-semibold uppercase text-[#040404]"
                  >
                    Register
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-6 rounded-xl border border-[#ececec] bg-[#f8f8f8] p-6 lg:col-span-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-14 shrink-0">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="h-14 w-14 rounded-full border border-[#e0e0e0] object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--primary-color)] text-lg font-bold text-white">
                          {user.name[0]?.toUpperCase()}
                        </div>
                      )}
                      <label
                        title="Change profile photo"
                        className="absolute -bottom-1 -right-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#e0e0e0] bg-white text-[#040404] shadow-sm hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                      >
                        <Camera className="h-3 w-3" />
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingAvatar}
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate font-bold text-[#040404]">
                        {user.name}
                      </h2>
                      <p className="truncate text-xs text-[#686666]">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleSaveProfile}
                    className="space-y-3 border-t border-[#e5e5e5] pt-5"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-[#040404]">
                      Update Profile
                    </p>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full Name"
                      className="h-10 w-full rounded-md border border-[#e0e0e0] bg-white px-3 text-xs"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone Number"
                      className="h-10 w-full rounded-md border border-[#e0e0e0] bg-white px-3 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="w-full rounded-md bg-[#040404] py-2 text-xs font-semibold uppercase text-white hover:bg-[var(--primary-color)]"
                    >
                      {savingProfile ? "Saving..." : "Save Profile"}
                    </button>
                  </form>

                  {/* Saved Address Book */}
                  <div className="space-y-3 border-t border-[#e5e5e5] pt-5">
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#040404]">
                        <MapPin className="h-3.5 w-3.5 text-[var(--primary-color)]" />
                        Saved Addresses
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (showAddAddr) {
                            setShowAddAddr(false);
                            setEditingAddrId(null);
                          } else {
                            setEditingAddrId(null);
                            setShowAddAddr(true);
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--primary-color)] hover:underline"
                      >
                        <Plus className="h-3 w-3" />
                        {showAddAddr ? "Close" : "Add New"}
                      </button>
                    </div>

                    {showAddAddr && (
                      <form
                        onSubmit={handleSaveAddress}
                        className="space-y-2 rounded-lg border border-[#e0e0e0] bg-white p-3"
                      >
                        <input
                          type="text"
                          required
                          value={addrLabel}
                          onChange={(e) => setAddrLabel(e.target.value)}
                          placeholder="Label (e.g. Home, Office)"
                          className="h-8 w-full rounded border border-[#e0e0e0] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          required
                          value={addrName}
                          onChange={(e) => setAddrName(e.target.value)}
                          placeholder="Recipient Name"
                          className="h-8 w-full rounded border border-[#e0e0e0] px-2.5 text-xs"
                        />
                        <input
                          type="tel"
                          required
                          value={addrPhone}
                          onChange={(e) => setAddrPhone(e.target.value)}
                          placeholder="Phone"
                          className="h-8 w-full rounded border border-[#e0e0e0] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          required
                          value={addrStreet}
                          onChange={(e) => setAddrStreet(e.target.value)}
                          placeholder="Street / House / Road"
                          className="h-8 w-full rounded border border-[#e0e0e0] px-2.5 text-xs"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            value={addrCity}
                            onChange={(e) => setAddrCity(e.target.value)}
                            placeholder="City"
                            className="h-8 w-full rounded border border-[#e0e0e0] px-2.5 text-xs"
                          />
                          <select
                            value={addrDistrict}
                            onChange={(e) => setAddrDistrict(e.target.value)}
                            className="h-8 w-full rounded border border-[#e0e0e0] bg-white px-2 text-xs"
                          >
                            {BD_DIVISIONS.map((div) => (
                              <optgroup key={div.division} label={div.division}>
                                {div.districts.map((dist) => (
                                  <option key={dist} value={dist}>
                                    {dist}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={addrPostal}
                            onChange={(e) => setAddrPostal(e.target.value)}
                            placeholder="Postal Code"
                            className="h-8 w-28 rounded border border-[#e0e0e0] px-2.5 text-xs"
                          />
                          <label className="flex items-center gap-1.5 text-[11px] text-[#444]">
                            <input
                              type="checkbox"
                              checked={addrDefault}
                              onChange={(e) => setAddrDefault(e.target.checked)}
                            />
                            Default
                          </label>
                        </div>
                        <button
                          type="submit"
                          disabled={savingAddr}
                          className="w-full rounded bg-[var(--primary-color)] py-1.5 text-[11px] font-semibold uppercase text-white"
                        >
                          {savingAddr ? "Saving..." : "Save Address"}
                        </button>
                      </form>
                    )}

                    {addresses.length === 0 ? (
                      <p className="text-xs text-[#686666]">
                        No saved addresses yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {addresses.map((addr) => (
                          <div
                            key={addr.id}
                            className="flex items-start justify-between gap-2 rounded-md border border-[#e5e5e5] bg-white p-2.5 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-bold text-[#040404]">
                                {addr.label}{" "}
                                {addr.isDefault && (
                                  <span className="ml-1 rounded bg-[#f3eee7] px-1.5 py-0.5 text-[10px] font-semibold text-[#040404]">
                                    Default
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-[#686666]">
                                {addr.street}, {addr.city}, {addr.district}
                              </p>
                              <p className="text-[11px] text-[#888]">
                                {addr.fullName} · {addr.phone}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <button
                                type="button"
                                onClick={() => startEditAddress(addr)}
                                aria-label="Edit address"
                                className="text-[#999] hover:text-[#040404]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteAddress(addr.id)}
                                aria-label="Delete address"
                                className="text-[#999] hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Change Password */}
                  <form
                    onSubmit={handleChangePassword}
                    className="space-y-2.5 border-t border-[#e5e5e5] pt-5"
                  >
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#040404]">
                      <KeyRound className="h-3.5 w-3.5 text-[var(--primary-color)]" />
                      Change Password
                    </p>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={currPass}
                      onChange={(e) => setCurrPass(e.target.value)}
                      placeholder="Current Password"
                      className="h-9 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder="New Password (min 6 chars)"
                      className="h-9 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={savingPass}
                      className="w-full rounded-md border border-[#040404] bg-white py-1.5 text-xs font-semibold uppercase text-[#040404] transition hover:bg-[#040404] hover:text-white"
                    >
                      {savingPass ? "Updating..." : "Update Password"}
                    </button>
                  </form>

                  <div className="space-y-2 border-t border-[#e5e5e5] pt-5 text-sm">
                    {user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2 rounded-md bg-[var(--primary-color)] px-4 py-2.5 text-xs font-semibold uppercase text-white"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Open Owner Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        router.push("/");
                      }}
                      className="flex w-full items-center gap-2 rounded-md border border-[#e0e0e0] bg-white px-4 py-2.5 text-xs font-semibold uppercase text-[#040404] hover:border-red-500 hover:text-red-600"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>

                <div className="space-y-8 lg:col-span-8">
                  <div>
                    <h3 className="mb-4 text-lg font-bold text-[#040404]">
                      Order History
                    </h3>
                    {loading ? (
                      <div className="h-40 animate-pulse rounded-lg bg-[#f6f6f6]" />
                    ) : orders.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-[#e0e0e0] p-10 text-center">
                        <Package className="mx-auto mb-2 h-8 w-8 text-[#999999]" />
                        <p className="text-sm text-[#686666]">
                          No orders placed yet.
                        </p>
                        <Link
                          href="/shop"
                          className="mt-3 inline-block text-xs font-semibold text-[var(--primary-color)] underline"
                        >
                          Start Shopping →
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {orders.map((o) => {
                          const hasOpenReturn = returns.some(
                            (r) =>
                              r.order?.orderNumber === o.orderNumber &&
                              ["PENDING", "APPROVED"].includes(r.status)
                          );
                          return (
                            <div
                              key={o.id}
                              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#ececec] bg-white p-5"
                            >
                              <div>
                                <p className="text-sm font-bold text-[#040404]">
                                  {o.orderNumber}
                                </p>
                                <p className="mt-0.5 text-xs text-[#686666]">
                                  {new Date(o.createdAt).toLocaleDateString()} ·{" "}
                                  {o.items.length} item(s) · {o.paymentMethod}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="rounded-full bg-[#f3eee7] px-3 py-1 text-xs font-semibold text-[#040404]">
                                  {o.orderStatus}
                                </span>
                                <span className="font-bold text-[var(--primary-color)]">
                                  {formatMoney(o.totalUsd, "BDT", o.exchangeRate)}
                                </span>
                                <Link
                                  href={`/track-order?orderNumber=${o.orderNumber}`}
                                  className="text-xs font-semibold underline hover:text-[var(--primary-color)]"
                                >
                                  Track
                                </Link>
                                <Link
                                  href={`/invoice/${o.orderNumber}`}
                                  className="text-xs font-semibold text-[var(--primary-color)] underline"
                                >
                                  Invoice
                                </Link>
                                {["PENDING", "CONFIRMED"].includes(o.orderStatus) && (
                                  <button
                                    type="button"
                                    onClick={() => handleCancelOrder(o.id)}
                                    className="rounded border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                                  >
                                    Cancel
                                  </button>
                                )}
                                {settings.enableReturns &&
                                  o.orderStatus === "DELIVERED" &&
                                  !hasOpenReturn && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setReturnTargetOrder(o.orderNumber)
                                      }
                                      className="inline-flex items-center gap-1 rounded border border-[#040404] px-2.5 py-1 text-xs font-semibold text-[#040404] hover:bg-[#040404] hover:text-white"
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                      Return
                                    </button>
                                  )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Inline Return Request Form */}
                  {returnTargetOrder && (
                    <form
                      onSubmit={handleSubmitReturn}
                      className="rounded-xl border border-[var(--primary-color)]/40 bg-[#f8f5ef] p-5"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="text-sm font-bold text-[#040404]">
                          Request Return / Refund — #{returnTargetOrder}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setReturnTargetOrder(null)}
                          className="text-xs font-semibold text-[#686666] hover:text-[#040404]"
                        >
                          Cancel
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[#040404]">
                            Reason *
                          </label>
                          <select
                            value={returnReason}
                            onChange={(e) => setReturnReason(e.target.value)}
                            className="h-10 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs"
                          >
                            <option value="Damaged / Defective Item">
                              Damaged / Defective Item
                            </option>
                            <option value="Wrong Product / Size">
                              Wrong Product / Size
                            </option>
                            <option value="Quality Not As Expected">
                              Quality Not As Expected
                            </option>
                            <option value="Changed Mind">Changed Mind</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[#040404]">
                            Additional Notes
                          </label>
                          <input
                            type="text"
                            value={returnNotes}
                            onChange={(e) => setReturnNotes(e.target.value)}
                            placeholder="Describe the issue briefly..."
                            className="h-10 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={submittingReturn}
                        className="mt-3 rounded-md bg-[var(--primary-color)] px-5 py-2 text-xs font-semibold uppercase text-white"
                      >
                        {submittingReturn ? "Submitting..." : "Submit Return Request"}
                      </button>
                    </form>
                  )}

                  {/* Customer Return Requests List */}
                  {returns.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-base font-bold text-[#040404]">
                        Return &amp; Refund Requests
                      </h3>
                      <div className="space-y-3">
                        {returns.map((ret) => (
                          <div
                            key={ret.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#ececec] bg-white p-4 text-xs"
                          >
                            <div>
                              <p className="font-bold text-[#040404]">
                                {ret.returnNumber} · Order #{ret.order?.orderNumber}
                              </p>
                              <p className="mt-0.5 text-[#686666]">
                                Reason: {ret.reason}
                                {ret.adminNote ? ` · Admin: ${ret.adminNote}` : ""}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-3 py-1 font-bold uppercase ${
                                ret.status === "COMPLETED" || ret.status === "APPROVED"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : ret.status === "REJECTED"
                                  ? "bg-red-50 text-red-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {ret.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Customer Product Reviews */}
                  <div>
                    <h3 className="mb-3 text-base font-bold text-[#040404]">
                      My Product Reviews ({myReviews.length})
                    </h3>
                    {myReviews.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-[#e0e0e0] bg-white p-5 text-xs text-[#686666]">
                        You haven&apos;t posted any product reviews yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {myReviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="flex items-start gap-3.5 rounded-lg border border-[#ececec] bg-white p-4 text-xs"
                          >
                            <img
                              src={rev.product.primaryImage}
                              alt={rev.product.name}
                              className="h-12 w-12 shrink-0 rounded bg-[#f6f6f6] object-contain p-1"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <Link
                                  href={`/product/${rev.product.slug}`}
                                  className="font-bold text-[#040404] hover:text-[var(--primary-color)]"
                                >
                                  {rev.product.name}
                                </Link>
                                <div className="flex items-center">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-3 w-3 ${
                                        i < rev.rating
                                          ? "fill-amber-400 text-amber-400"
                                          : "text-neutral-300"
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                              <p className="mt-1 text-[#686666]">{rev.comment}</p>
                              {rev.ownerReply && (
                                <p className="mt-1.5 rounded bg-[#f8f5ef] px-2.5 py-1.5 text-[11px] text-[#040404]">
                                  <strong>Store Reply:</strong> {rev.ownerReply}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
