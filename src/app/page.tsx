"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import PersonCard from "@/components/PersonCard";
import AddPersonDialog from "@/components/AddPersonDialog";
import ThresholdSettingsDialog from "@/components/ThresholdSettingsDialog";
import { today } from "@/lib/date";

interface Person {
  id: string;
  name: string;
}

interface SneezeRecord {
  personId: string;
  sneezeCount: number;
}

interface Settings {
  dailyThreshold: number;
}

export default function Home() {
  const [people, setPeople] = useState<Person[]>([]);
  const [todayRecords, setTodayRecords] = useState<Record<string, number>>({});
  const [threshold, setThreshold] = useState(10);
  const [addOpen, setAddOpen] = useState(false);
  const [thresholdOpen, setThresholdOpen] = useState(false);

  const fetchAll = useCallback(async () => {
    const [peopleRes, recordsRes, settingsRes] = await Promise.all([
      fetch("/api/people"),
      fetch(`/api/sneeze-records?date=${today()}`),
      fetch("/api/settings"),
    ]);
    const [peopleData, recordsData, settingsData] = await Promise.all([
      peopleRes.json() as Promise<Person[]>,
      recordsRes.json() as Promise<SneezeRecord[]>,
      settingsRes.json() as Promise<Settings>,
    ]);

    setPeople(peopleData);
    setThreshold(settingsData.dailyThreshold);

    const map: Record<string, number> = {};
    for (const r of recordsData) map[r.personId] = r.sneezeCount;
    setTodayRecords(map);
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 30_000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  async function handleAddPerson(name: string) {
    const res = await fetch("/api/people", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error ?? "Failed to add person");
    }
    await fetchAll();
  }

  async function handleSneeze(personId: string) {
    await fetch("/api/sneeze-records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ personId }),
    });
    setTodayRecords((prev) => ({ ...prev, [personId]: (prev[personId] ?? 0) + 1 }));
  }

  async function handleDelete(personId: string) {
    if (!confirm("Remove this person and all their records?")) return;
    await fetch(`/api/people/${personId}`, { method: "DELETE" });
    await fetchAll();
  }

  async function handleSaveThreshold(value: number) {
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dailyThreshold: value }),
    });
    setThreshold(value);
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🤧</span>
            <h1 className="text-xl font-bold">Sneezarator</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setThresholdOpen(true)}>
              ⚙ Threshold: {threshold}
            </Button>
            <Link href="/dashboard">
              <Button variant="outline" size="sm">📊 Dashboard</Button>
            </Link>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              + Add Person
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8">
        {people.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center text-muted-foreground">
            <span className="text-6xl">🤧</span>
            <p className="text-lg">No people yet. Add someone to start tracking!</p>
            <Button onClick={() => setAddOpen(true)}>+ Add Person</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((person) => (
              <PersonCard
                key={person.id}
                id={person.id}
                name={person.name}
                todayCount={todayRecords[person.id] ?? 0}
                threshold={threshold}
                onSneeze={handleSneeze}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      <AddPersonDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onAdd={handleAddPerson}
      />

      <ThresholdSettingsDialog
        open={thresholdOpen}
        onOpenChange={setThresholdOpen}
        currentThreshold={threshold}
        onSave={handleSaveThreshold}
      />
    </main>
  );
}
