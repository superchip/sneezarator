"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import RecordFormDialog, { RecordFormData } from "@/components/RecordFormDialog";
import { moodEmoji } from "@/lib/moods";

interface Person {
  id: string;
  name: string;
}

interface SneezeRecord {
  id: string;
  date: string;
  sneezeCount: number;
  wasSick: boolean;
  mood: string | null;
  person: Person;
  personId: string;
}

export default function DashboardPage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [records, setRecords] = useState<SneezeRecord[]>([]);
  const [threshold, setThreshold] = useState(10);
  const [filterPerson, setFilterPerson] = useState("all");
  const [filterStart, setFilterStart] = useState("");
  const [filterEnd, setFilterEnd] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<(RecordFormData & { id: string }) | undefined>(undefined);

  const fetchRecords = useCallback(async () => {
    const params = new URLSearchParams();
    if (filterPerson && filterPerson !== "all") params.set("personId", filterPerson);
    if (filterStart) params.set("startDate", filterStart);
    if (filterEnd) params.set("endDate", filterEnd);
    const [peopleRes, recordsRes, settingsRes] = await Promise.all([
      fetch("/api/people"),
      fetch(`/api/sneeze-records?${params.toString()}`),
      fetch("/api/settings"),
    ]);
    const [peopleData, recordsData, settingsData] = await Promise.all([
      peopleRes.json(),
      recordsRes.json(),
      settingsRes.json(),
    ]);
    setPeople(peopleData);
    setRecords(recordsData);
    setThreshold(settingsData.dailyThreshold);
  }, [filterPerson, filterStart, filterEnd]);

  useEffect(() => { fetchRecords(); }, [fetchRecords]);

  async function handleSave(data: RecordFormData, id?: string) {
    if (id) {
      await fetch(`/api/sneeze-records/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } else {
      await fetch("/api/sneeze-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personId: data.personId, date: data.date }),
      });
      const res2 = await fetch(`/api/sneeze-records?personId=${data.personId}&date=${data.date}`);
      const recs: SneezeRecord[] = await res2.json();
      if (recs[0]) {
        await fetch(`/api/sneeze-records/${recs[0].id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sneezeCount: data.sneezeCount, wasSick: data.wasSick, mood: data.mood }),
        });
      }
    }
    fetchRecords();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this record?")) return;
    await fetch(`/api/sneeze-records/${id}`, { method: "DELETE" });
    fetchRecords();
  }

  function openEdit(r: SneezeRecord) {
    setEditRecord({ id: r.id, personId: r.personId, date: r.date, sneezeCount: r.sneezeCount, wasSick: r.wasSick, mood: r.mood });
    setFormOpen(true);
  }

  function openAdd() {
    setEditRecord(undefined);
    setFormOpen(true);
  }

  return (
    <main className="min-h-screen">
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          padding: "14px 24px",
          background: "rgba(255,255,255,0.8)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Link href="/">
            <button
              onMouseEnter={(e) => { e.currentTarget.style.background = "#f3f4f6"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "6px 10px",
                borderRadius: 8,
                border: "none",
                background: "transparent",
                color: "#374151",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
                transition: "background 0.15s ease",
              }}
            >
              ← Tracker
            </button>
          </Link>
          <span style={{ fontSize: 20 }}>📊</span>
          <span
            style={{
              fontFamily: "var(--font-fredoka)",
              fontWeight: 700,
              fontSize: 21,
              letterSpacing: "-0.01em",
              color: "#4338ca",
            }}
          >
            Dashboard
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Link href="/achievements">
            <button
              className="snz-pill"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                borderRadius: 999,
                border: "1px solid #e5e7eb",
                background: "#fff",
                color: "#374151",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              🏆 Trophies
            </button>
          </Link>
          <button
            className="snz-pill"
            onClick={() => { window.location.href = "/api/export"; }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 999,
              border: "1px solid #e5e7eb",
              background: "#fff",
              color: "#374151",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            ⬇ Export CSV
          </button>
          <button
            className="snz-prim"
            onClick={openAdd}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 16px",
              borderRadius: 999,
              border: "none",
              background: "linear-gradient(135deg, #4f46e5, #4338ca)",
              color: "#fff",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 3px 10px rgba(67,56,202,0.35)",
            }}
          >
            + Add Record
          </button>
        </div>
      </header>

      {/* Filter bar */}
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "20px 24px 0",
          display: "flex",
          alignItems: "center",
          gap: 18,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Label style={{ fontSize: 13, color: "#6b7280", fontWeight: 500 }}>Person</Label>
          <Select value={filterPerson} onValueChange={(v) => setFilterPerson(v ?? "all")}>
            <SelectTrigger
              className="w-36"
              style={{ fontSize: 13, borderRadius: 8, borderColor: "#e5e7eb" }}
            >
              <span>
                {filterPerson === "all"
                  ? "All people"
                  : people.find((p) => p.id === filterPerson)?.name ?? "All people"}
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All people</SelectItem>
              {people.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Label style={{ fontSize: 13, color: "#6b7280", fontWeight: 500 }}>From</Label>
          <Input
            type="date"
            value={filterStart}
            onChange={(e) => setFilterStart(e.target.value)}
            className="w-36"
            style={{ fontSize: 13, borderRadius: 8, borderColor: "#e5e7eb" }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Label style={{ fontSize: 13, color: "#6b7280", fontWeight: 500 }}>To</Label>
          <Input
            type="date"
            value={filterEnd}
            onChange={(e) => setFilterEnd(e.target.value)}
            className="w-36"
            style={{ fontSize: 13, borderRadius: 8, borderColor: "#e5e7eb" }}
          />
        </div>
        <button
          onMouseEnter={(e) => { e.currentTarget.style.background = "#f3f4f6"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          onClick={() => { setFilterPerson("all"); setFilterStart(""); setFilterEnd(""); }}
          style={{
            padding: "7px 12px",
            borderRadius: 8,
            border: "none",
            background: "transparent",
            color: "#6b7280",
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
            transition: "background 0.15s ease",
          }}
        >
          Clear
        </button>
      </div>

      {/* Table */}
      <div style={{ maxWidth: 1200, margin: "18px auto 0", padding: "0 24px 40px" }}>
        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            overflow: "hidden",
            background: "#fff",
            boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
          }}
        >
          <Table>
            <TableHeader>
              <TableRow style={{ background: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                <TableHead style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.04em", color: "#6b7280", fontWeight: 600 }}>Date</TableHead>
                <TableHead style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.04em", color: "#6b7280", fontWeight: 600 }}>Person</TableHead>
                <TableHead className="text-center" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.04em", color: "#6b7280", fontWeight: 600 }}>Sneezes</TableHead>
                <TableHead className="text-center" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.04em", color: "#6b7280", fontWeight: 600 }}>Sick?</TableHead>
                <TableHead className="text-center" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.04em", color: "#6b7280", fontWeight: 600 }}>Mood</TableHead>
                <TableHead className="text-right" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.04em", color: "#6b7280", fontWeight: 600 }}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10" style={{ color: "#9ca3af" }}>
                    No records found.
                  </TableCell>
                </TableRow>
              ) : (
                records.map((r) => (
                  <TableRow key={r.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    <TableCell style={{ fontFamily: "var(--font-geist-mono), monospace", color: "#374151", fontSize: 13.5 }}>
                      {r.date}
                    </TableCell>
                    <TableCell style={{ fontWeight: 600, fontSize: 13.5 }}>{r.person.name}</TableCell>
                    <TableCell
                      className="text-center tabular-nums"
                      style={{
                        fontSize: 13.5,
                        color: r.sneezeCount >= threshold ? "#f43f5e" : "#111827",
                        fontWeight: r.sneezeCount >= threshold ? 700 : 400,
                      }}
                    >
                      {r.sneezeCount}
                    </TableCell>
                    <TableCell className="text-center" style={{ fontSize: 13.5 }}>{r.wasSick ? "✅" : "—"}</TableCell>
                    <TableCell className="text-center" style={{ fontSize: 16 }}>{r.mood ? moodEmoji(r.mood) : "—"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEdit(r)}
                          title="Edit"
                          onMouseEnter={(e) => { e.currentTarget.style.background = "#f3f4f6"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                          style={{ width: 30, height: 30, border: "none", background: "transparent", borderRadius: 6, cursor: "pointer", fontSize: 14, transition: "background 0.15s ease" }}
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(r.id)}
                          title="Delete"
                          onMouseEnter={(e) => { e.currentTarget.style.background = "#fff1f2"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                          style={{ width: 30, height: 30, border: "none", background: "transparent", borderRadius: 6, cursor: "pointer", fontSize: 14, transition: "background 0.15s ease" }}
                        >
                          🗑️
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <div style={{ marginTop: 12, color: "#9ca3af", fontSize: 12 }}>
          {records.length} record{records.length !== 1 ? "s" : ""}
        </div>
      </div>

      <RecordFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        people={people}
        initial={editRecord}
        onSave={handleSave}
      />
    </main>
  );
}
