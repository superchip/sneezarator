"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import PersonCard from "@/components/PersonCard";
import AddPersonDialog from "@/components/AddPersonDialog";
import ThresholdSettingsDialog from "@/components/ThresholdSettingsDialog";
import { today } from "@/lib/date";

interface Person { id: string; name: string; }
interface SneezeRecord { personId: string; sneezeCount: number; }
interface Settings { dailyThreshold: number; }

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
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <span
            className="snz-logo"
            style={{ fontSize: 26, display: "inline-block", cursor: "default" }}
          >
            🤧
          </span>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
            <span
              style={{
                fontFamily: "var(--font-fredoka)",
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: "-0.01em",
                color: "#4338ca",
              }}
            >
              Sneezarator
            </span>
            <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: 500, marginTop: 3 }}>
              one sneeze at a time · bless you 💙
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            className="snz-pill"
            onClick={() => setThresholdOpen(true)}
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
            ⚙ Threshold: {threshold}
          </button>
          <Link href="/dashboard">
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
              📊 Dashboard
            </button>
          </Link>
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
            className="snz-prim"
            onClick={() => setAddOpen(true)}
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
            + Add Person
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: 32 }}>
        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              fontFamily: "var(--font-fredoka)",
              fontWeight: 600,
              fontSize: 28,
              color: "#4338ca",
              lineHeight: 1,
            }}
          >
            {new Date().toLocaleDateString("en-US", { weekday: "long" })}
          </div>
          <div style={{ fontSize: 14, color: "#9ca3af", marginTop: 4 }}>
            {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </div>
        </div>
        {people.length === 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              textAlign: "center",
              padding: "90px 20px",
            }}
          >
            <div style={{ fontSize: 72, animation: "snz-float 3s ease-in-out infinite" }}>🤧</div>
            <div
              style={{
                fontFamily: "var(--font-fredoka)",
                fontWeight: 600,
                fontSize: 19,
                color: "#4338ca",
              }}
            >
              It&apos;s quiet in here…
            </div>
            <div style={{ color: "#9ca3af", fontSize: 14 }}>
              No people yet. Add someone to start tracking those sneezes!
            </div>
            <button
              className="snz-prim"
              onClick={() => setAddOpen(true)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "11px 20px",
                borderRadius: 999,
                border: "none",
                background: "linear-gradient(135deg, #4f46e5, #4338ca)",
                color: "#fff",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 3px 10px rgba(67,56,202,0.35)",
              }}
            >
              + Add Person
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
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

      <AddPersonDialog open={addOpen} onOpenChange={setAddOpen} onAdd={handleAddPerson} />
      <ThresholdSettingsDialog
        open={thresholdOpen}
        onOpenChange={setThresholdOpen}
        currentThreshold={threshold}
        onSave={handleSaveThreshold}
      />
    </main>
  );
}
