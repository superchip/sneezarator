"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Props {
  id: string;
  name: string;
  todayCount: number;
  threshold: number;
  onSneeze: (personId: string) => Promise<void>;
  onDelete: (personId: string) => void;
}

export default function PersonCard({ id, name, todayCount, threshold, onSneeze, onDelete }: Props) {
  const [loading, setLoading] = useState(false);
  const exceeded = todayCount >= threshold;

  async function handleSneeze() {
    setLoading(true);
    try {
      await onSneeze(id);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={`relative flex flex-col items-center gap-4 rounded-2xl border-2 p-6 shadow-sm transition-colors ${
        exceeded
          ? "border-red-400 bg-red-50 dark:bg-red-950/20"
          : "border-border bg-card"
      }`}
    >
      {exceeded && (
        <Badge variant="destructive" className="absolute top-3 right-3 text-xs">
          ⚠ Threshold exceeded
        </Badge>
      )}

      <p className="text-lg font-semibold">{name}</p>

      <span className={`text-6xl font-bold tabular-nums ${exceeded ? "text-red-500" : "text-primary"}`}>
        {todayCount}
      </span>

      <p className="text-xs text-muted-foreground">sneezes today</p>

      <Button
        size="lg"
        variant={exceeded ? "destructive" : "default"}
        className="w-full text-lg"
        onClick={handleSneeze}
        disabled={loading}
      >
        🤧 +1
      </Button>

      <button
        onClick={() => onDelete(id)}
        className="absolute top-3 left-3 text-muted-foreground hover:text-destructive transition-colors text-sm"
        title="Remove person"
      >
        ✕
      </button>
    </div>
  );
}
