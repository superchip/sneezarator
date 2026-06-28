"use client";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { MOODS } from "@/lib/moods";
import { today } from "@/lib/date";

interface Person {
  id: string;
  name: string;
}

export interface RecordFormData {
  personId: string;
  date: string;
  sneezeCount: number;
  wasSick: boolean;
  mood: string | null;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  people: Person[];
  initial?: RecordFormData & { id?: string };
  onSave: (data: RecordFormData, id?: string) => Promise<void>;
}

export default function RecordFormDialog({ open, onOpenChange, people, initial, onSave }: Props) {
  const [personId, setPersonId] = useState(initial?.personId ?? "");
  const [date, setDate] = useState(initial?.date ?? today());
  const [sneezeCount, setSneezeCount] = useState(String(initial?.sneezeCount ?? 1));
  const [wasSick, setWasSick] = useState(initial?.wasSick ?? false);
  const [mood, setMood] = useState<string>(initial?.mood ?? "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setPersonId(initial?.personId ?? "");
      setDate(initial?.date ?? today());
      setSneezeCount(String(initial?.sneezeCount ?? 1));
      setWasSick(initial?.wasSick ?? false);
      setMood(initial?.mood ?? "");
    }
  }, [open, initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!personId) return;
    setLoading(true);
    try {
      await onSave(
        {
          personId,
          date,
          sneezeCount: parseInt(sneezeCount, 10) || 0,
          wasSick,
          mood: mood || null,
        },
        initial?.id
      );
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{initial?.id ? "Edit Record" : "Add Record"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Person</Label>
              <Select value={personId} onValueChange={(v) => setPersonId(v ?? "")}>
                <SelectTrigger>
                  <span className={personId ? "" : "text-muted-foreground"}>
                    {people.find((p) => p.id === personId)?.name ?? "Select person…"}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  {people.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="record-date">Date</Label>
              <Input
                id="record-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="sneeze-count">Sneeze Count</Label>
              <Input
                id="sneeze-count"
                type="number"
                min={0}
                value={sneezeCount}
                onChange={(e) => setSneezeCount(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="was-sick"
                checked={wasSick}
                onCheckedChange={(v) => setWasSick(Boolean(v))}
              />
              <Label htmlFor="was-sick">Was sick?</Label>
            </div>

            <div className="space-y-1">
              <Label>Mood</Label>
              <Select value={mood} onValueChange={(v) => setMood(v ?? "")}>
                <SelectTrigger>
                  {(() => {
                    const m = MOODS.find((m) => m.value === mood);
                    return m
                      ? <span>{m.emoji} {m.label}</span>
                      : <span className="text-muted-foreground">Select mood…</span>;
                  })()}
                </SelectTrigger>
                <SelectContent>
                  {MOODS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.emoji} {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !personId}>
              {loading ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
