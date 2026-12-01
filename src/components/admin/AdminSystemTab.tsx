"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, History, MapPin, Plus, Trash2, Users } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface TeamRow {
  id: string;
  name: string;
  role: string;
  bio: string;
}

interface LocationRow {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  hours: string;
}

interface AuditRow {
  id: string;
  actorEmail: string;
  action: string;
  entity: string;
  details: string;
  createdAt: string;
}

export function AdminSystemTab() {
  const { notify } = useStore();
  const [team, setTeam] = useState<TeamRow[]>([]);
  const [locations, setLocations] = useState<LocationRow[]>([]);
  const [logs, setLogs] = useState<AuditRow[]>([]);

  const [teamForm, setTeamForm] = useState({
    name: "",
    role: "",
    bio: "",
  });

  const [locForm, setLocForm] = useState({
    name: "",
    address: "",
    city: "",
    phone: "",
    hours: "10:00 AM – 9:00 PM",
  });

  const load = useCallback(async () => {
    const [tRes, lRes, aRes] = await Promise.all([
      fetch("/api/admin/team").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/locations").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/audit-logs").then((r) => (r.ok ? r.json() : null)),
    ]);
    if (tRes?.teamMembers) setTeam(tRes.teamMembers);
    if (lRes?.locations) setLocations(lRes.locations);
    if (aRes?.logs) setLogs(aRes.logs);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-8">
      {/* Backup Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#ececec] bg-white p-6">
        <div>
          <h2 className="text-lg font-bold text-[#040404]">
            Full Store Data Backup (100% Ownership Export)
          </h2>
          <p className="text-xs text-[#686666]">
            Download a complete JSON snapshot of your products, categories,
            orders, coupons, blog posts, and settings anytime.
          </p>
        </div>
        <a
          href="/api/admin/audit-logs?export=backup"
          className="inline-flex items-center gap-2 rounded-md bg-[var(--primary-color)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
        >
          <Download className="h-4 w-4" />
          Download JSON Backup
        </a>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        {/* Team Members */}
        <div className="rounded-xl border border-[#ececec] bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-[var(--primary-color)]" />
            <h3 className="text-lg font-bold">Studio Team Members</h3>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/team", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...teamForm,
                  sortOrder: team.length + 1,
                }),
              });
              if (res.ok) {
                notify("Team member added!");
                setTeamForm({ name: "", role: "", bio: "" });
                load();
              }
            }}
            className="mb-5 space-y-2.5 rounded-lg bg-[#f8f8f8] p-4"
          >
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={teamForm.name}
                onChange={(e) =>
                  setTeamForm({ ...teamForm, name: e.target.value })
                }
                placeholder="Member Name *"
                className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
              />
              <input
                type="text"
                required
                value={teamForm.role}
                onChange={(e) =>
                  setTeamForm({ ...teamForm, role: e.target.value })
                }
                placeholder="Role / Title *"
                className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
              />
            </div>
            <input
              type="text"
              required
              value={teamForm.bio}
              onChange={(e) =>
                setTeamForm({ ...teamForm, bio: e.target.value })
              }
              placeholder="Short bio *"
              className="h-10 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded bg-[#040404] px-4 py-2 text-xs font-semibold uppercase text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Member
            </button>
          </form>

          <div className="divide-y divide-[#f2f2f2] text-sm">
            {team.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div>
                  <p className="font-semibold text-[#040404]">{m.name}</p>
                  <p className="text-xs text-[#686666]">{m.role}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/team?id=${m.id}`, {
                      method: "DELETE",
                    });
                    load();
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Store Locations */}
        <div className="rounded-xl border border-[#ececec] bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[var(--primary-color)]" />
            <h3 className="text-lg font-bold">Showroom Locations</h3>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/locations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...locForm,
                  mapQuery: `${locForm.address}, ${locForm.city}`,
                  sortOrder: locations.length + 1,
                }),
              });
              if (res.ok) {
                notify("Showroom added!");
                setLocForm({
                  name: "",
                  address: "",
                  city: "",
                  phone: "",
                  hours: "10:00 AM – 9:00 PM",
                });
                load();
              }
            }}
            className="mb-5 space-y-2.5 rounded-lg bg-[#f8f8f8] p-4"
          >
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={locForm.name}
                onChange={(e) =>
                  setLocForm({ ...locForm, name: e.target.value })
                }
                placeholder="Branch Name *"
                className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
              />
              <input
                type="text"
                required
                value={locForm.city}
                onChange={(e) =>
                  setLocForm({ ...locForm, city: e.target.value })
                }
                placeholder="City (e.g. Dhaka) *"
                className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
              />
            </div>
            <input
              type="text"
              required
              value={locForm.address}
              onChange={(e) =>
                setLocForm({ ...locForm, address: e.target.value })
              }
              placeholder="Street Address *"
              className="h-10 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={locForm.phone}
                onChange={(e) =>
                  setLocForm({ ...locForm, phone: e.target.value })
                }
                placeholder="Phone *"
                className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
              />
              <input
                type="text"
                required
                value={locForm.hours}
                onChange={(e) =>
                  setLocForm({ ...locForm, hours: e.target.value })
                }
                placeholder="Opening Hours *"
                className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded bg-[#040404] px-4 py-2 text-xs font-semibold uppercase text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Branch
            </button>
          </form>

          <div className="divide-y divide-[#f2f2f2] text-sm">
            {locations.map((loc) => (
              <div
                key={loc.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div>
                  <p className="font-semibold text-[#040404]">{loc.name}</p>
                  <p className="text-xs text-[#686666]">
                    {loc.address}, {loc.city}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/locations?id=${loc.id}`, {
                      method: "DELETE",
                    });
                    load();
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Log */}
      <div className="rounded-xl border border-[#ececec] bg-white p-6">
        <div className="mb-4 flex items-center gap-2">
          <History className="h-5 w-5 text-[var(--primary-color)]" />
          <h3 className="text-lg font-bold">Owner Activity Audit Log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#ececec] uppercase text-[#686666]">
              <tr>
                <th className="py-2.5">Time</th>
                <th className="py-2.5">Actor</th>
                <th className="py-2.5">Action</th>
                <th className="py-2.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2f2f2]">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2.5 text-[#686666]">
                    {new Date(l.createdAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 font-medium">{l.actorEmail}</td>
                  <td className="py-2.5">
                    <span className="rounded bg-[#f3eee7] px-2 py-0.5 font-semibold text-[#040404]">
                      {l.action}
                    </span>
                  </td>
                  <td className="py-2.5 text-[#686666]">{l.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
