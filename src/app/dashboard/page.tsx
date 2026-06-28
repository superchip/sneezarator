"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
    const [peopleRes, recordsRes] = await Promise.all([
      fetch("/api/people"),
      fetch(`/api/sneeze-records?${params.toString()}`),
    ]);
    const [peopleData, recordsData] = await Promise.all([
      peopleRes.json(),
      recordsRes.json(),
    ]);
    setPeople(peopleData);
    setRecords(recordsData);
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
      // then update count/sick/mood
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

  function handleExport() {
    window.location.href = "/api/export";
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm">← Tracker</Button>
            </Link>
            <div className="flex items-center gap-2">
              <span className="text-xl">📊</span>
              <h1 className="text-xl font-bold">Dashboard</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExport}>
              ⬇ Export CSV
            </Button>
            <Button size="sm" onClick={openAdd}>
              + Add Record
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 space-y-4">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="space-y-1">
            <Label>Person</Label>
            <Select value={filterPerson} onValueChange={(v) => setFilterPerson(v ?? "all")}>
              <SelectTrigger className="w-40">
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
          <div className="space-y-1">
            <Label>From</Label>
            <Input type="date" value={filterStart} onChange={(e) => setFilterStart(e.target.value)} className="w-36" />
          </div>
          <div className="space-y-1">
            <Label>To</Label>
            <Input type="date" value={filterEnd} onChange={(e) => setFilterEnd(e.target.value)} className="w-36" />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setFilterPerson("all"); setFilterStart(""); setFilterEnd(""); }}
          >
            Clear
          </Button>
        </div>

        {/* Table */}
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Person</TableHead>
                <TableHead className="text-center">Sneezes</TableHead>
                <TableHead className="text-center">Sick?</TableHead>
                <TableHead className="text-center">Mood</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    No records found.
                  </TableCell>
                </TableRow>
              ) : (
                records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="tabular-nums">{r.date}</TableCell>
                    <TableCell className="font-medium">{r.person.name}</TableCell>
                    <TableCell className="text-center tabular-nums">{r.sneezeCount}</TableCell>
                    <TableCell className="text-center">{r.wasSick ? "✅" : "—"}</TableCell>
                    <TableCell className="text-center text-xl">{r.mood ? moodEmoji(r.mood) : "—"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(r)}>✏️</Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(r.id)} className="text-destructive hover:text-destructive">🗑️</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <p className="text-xs text-muted-foreground">{records.length} record{records.length !== 1 ? "s" : ""}</p>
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
