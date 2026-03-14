"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Filter, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import type { ProcedureRecord } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";

export function ProceduresTable({ procedures }: { procedures: ProcedureRecord[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(procedures);
  const [searchTerm, setSearchTerm] = useState("");
  const [specialty, setSpecialty] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    setRows(procedures);
  }, [procedures]);

  const specialties = useMemo(() => {
    return Array.from(new Set(rows.map((item) => item.specialty))).sort();
  }, [rows]);

  const filtered = useMemo(() => {
    return rows.filter((procedure) => {
      const matchesSpecialty = specialty === "all" || procedure.specialty === specialty;
      const query = searchTerm.trim().toLowerCase();

      if (!query) {
        return matchesSpecialty;
      }

      const matchesSearch =
        procedure.patientName.toLowerCase().includes(query) ||
        procedure.title.toLowerCase().includes(query) ||
        procedure.id.toLowerCase().includes(query) ||
        (procedure.attendingPhysician ?? "").toLowerCase().includes(query) ||
        (procedure.patientMrn ?? "").toLowerCase().includes(query);

      return matchesSpecialty && matchesSearch;
    });
  }, [rows, searchTerm, specialty]);

  async function handleDelete(id: string) {
    const proceed = window.confirm("Delete this procedure? This action cannot be undone.");

    if (!proceed) {
      return;
    }

    setDeletingId(id);

    try {
      const response = await fetch(`/api/procedures/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        toast.error(result.error ?? "Unable to delete procedure.");
        return;
      }

      setRows((current) => current.filter((procedure) => procedure.id !== id));
      toast.success("Procedure deleted.");
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="enterprise-card fade-rise overflow-hidden rounded-[2rem]">
      <div className="brand-gradient px-6 py-4 text-white">
        <p className="text-sm uppercase tracking-[0.18em] text-white/80">Procedure Log</p>
        <h2 className="headline-font mt-2 text-3xl font-bold">All clinical procedures</h2>
      </div>

      <div className="p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600">
              <Search className="size-4" />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search patient or MRN"
                className="w-40 bg-transparent outline-none md:w-56"
              />
            </label>
            <label className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600">
              <Filter className="size-4" />
              <select value={specialty} onChange={(event) => setSpecialty(event.target.value)} className="bg-transparent outline-none">
                <option value="all">All specialties</option>
                {specialties.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <div className="text-xs text-slate-500">{filtered.length} result(s)</div>
          </div>
          <div className="flex gap-2">
            {(searchTerm || specialty !== "all") && (
              <Button type="button" variant="outline" className="rounded-md px-5" onClick={() => {
                setSearchTerm("");
                setSpecialty("all");
              }}>
                Clear
              </Button>
            )}
            <Link href="/dashboard/procedures/new">
              <Button className="rounded-md px-5">New procedure</Button>
            </Link>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <table className="w-full border-collapse">
            <thead className="bg-[linear-gradient(90deg,_#f6f8ff_0%,_#f7f0ff_100%)]">
              <tr className="text-left text-sm text-slate-500">
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Specialty</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Room</th>
                <th className="px-4 py-3">Started</th>
                <th className="px-4 py-3">Report</th>
                <th className="px-4 py-3">Open</th>
                <th className="px-4 py-3">Delete</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((procedure) => (
                  <tr key={procedure.id} className="border-t border-slate-200 text-sm text-slate-700 transition hover:bg-slate-50">
                    <td className="px-4 py-4">
                      <Link href={`/dashboard/procedures/${procedure.id}`} className="block">
                        <div className="font-medium text-slate-900 hover:text-[#7b1cff]">{procedure.patientName}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          {procedure.title}
                          {procedure.patientMrn ? ` • MRN: ${procedure.patientMrn}` : ""}
                          {procedure.attendingPhysician ? ` • Dr: ${procedure.attendingPhysician}` : ""}
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-4">{procedure.specialty}</td>
                    <td className="px-4 py-4 capitalize">{procedure.status.replaceAll("_", " ")}</td>
                    <td className="px-4 py-4">{procedure.room}</td>
                    <td className="px-4 py-4">{procedure.startedAt}</td>
                    <td className="px-4 py-4">
                      <Link href={`/dashboard/procedures/${procedure.id}/report`} className="font-medium text-slate-600 hover:text-[#7b1cff]">
                        View report
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      <Link href={`/dashboard/procedures/${procedure.id}`} className="font-medium text-[#7b1cff]">
                        Open
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded border border-rose-200 px-2 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={() => handleDelete(procedure.id)}
                        disabled={deletingId === procedure.id}
                      >
                        <Trash2 className="size-3.5" />
                        {deletingId === procedure.id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-500">
                    No procedures match your search/filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
