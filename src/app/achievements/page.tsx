"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ACHIEVEMENTS,
  type LeaderboardResponse,
  type PersonStats,
  type MetricKey,
} from "@/lib/achievements";

const METRIC_OPTIONS = [
  { id: "totalSneezes" as MetricKey, label: "Total Sneezes", emoji: "🤧" },
  { id: "bestDay"      as MetricKey, label: "Best Day",      emoji: "🎯" },
  { id: "longestStreak"as MetricKey, label: "Streak",        emoji: "🔥" },
  { id: "sickDays"     as MetricKey, label: "Sick Days",     emoji: "😷" },
];

const METRIC_LABELS: Record<MetricKey, string> = {
  totalSneezes: "total sneezes",
  bestDay:      "best single day",
  longestStreak:"day streak",
  sickDays:     "sick days",
};

function getMetricValue(p: PersonStats, m: MetricKey): number {
  return p[m];
}

function funStat(p: PersonStats, m: MetricKey): string {
  if (m === "totalSneezes")  return `avg ${p.dailyAverage}/day`;
  if (m === "bestDay")       return `${p.totalSneezes} total`;
  if (m === "longestStreak") return `${p.currentStreak} day current streak`;
  return `${p.totalSneezes} total sneezes`;
}

function rankBadge(i: number): string {
  if (i === 0) return "🥇";
  if (i === 1) return "🥈";
  if (i === 2) return "🥉";
  return String(i + 1);
}

interface PodiumSpotProps {
  person: PersonStats;
  rank: 1 | 2 | 3;
  metric: MetricKey;
}

function PodiumSpot({ person, rank, metric }: PodiumSpotProps) {
  const configs = {
    1: {
      cardWidth: 196,
      pedestalHeight: 100,
      gradient: "linear-gradient(135deg, #fbbf24, #f59e0b)",
      rankEmoji: "👑",
      nameFontSize: 18,
      valueFontSize: 40,
      cardClass: "snz-podium-gold",
      cardBorder: "2px solid #fbbf24",
      textColor: "#92400e",
    },
    2: {
      cardWidth: 168,
      pedestalHeight: 72,
      gradient: "linear-gradient(135deg, #94a3b8, #64748b)",
      rankEmoji: "🥈",
      nameFontSize: 15,
      valueFontSize: 28,
      cardClass: "",
      cardBorder: "1px solid #e5e7eb",
      textColor: "#1e293b",
    },
    3: {
      cardWidth: 152,
      pedestalHeight: 56,
      gradient: "linear-gradient(135deg, #d97706, #b45309)",
      rankEmoji: "🥉",
      nameFontSize: 15,
      valueFontSize: 28,
      cardClass: "",
      cardBorder: "1px solid #e5e7eb",
      textColor: "#451a03",
    },
  } as const;

  const cfg = configs[rank];
  const value = getMetricValue(person, metric);
  const secondary = funStat(person, metric);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        className={cfg.cardClass}
        style={{
          width: cfg.cardWidth,
          background: "#fff",
          border: cfg.cardBorder,
          borderRadius: 14,
          padding: "16px 12px 14px",
          textAlign: "center",
          marginBottom: 0,
          boxShadow: rank === 1 ? "0 4px 24px rgba(251,191,36,0.25), 0 1px 3px rgba(0,0,0,0.08)" : "0 2px 8px rgba(0,0,0,0.07)",
        }}
      >
        <div style={{ fontSize: rank === 1 ? 28 : 22, marginBottom: 6 }}>{cfg.rankEmoji}</div>
        <div
          style={{
            fontFamily: "var(--font-fredoka)",
            fontWeight: 600,
            fontSize: cfg.nameFontSize,
            color: "#111827",
            marginBottom: 4,
            lineHeight: 1.2,
            wordBreak: "break-word",
          }}
        >
          {person.name}
        </div>
        <div
          style={{
            fontFamily: "var(--font-fredoka)",
            fontWeight: 700,
            fontSize: cfg.valueFontSize,
            color: cfg.textColor,
            lineHeight: 1,
            marginBottom: 2,
          }}
        >
          {value}
        </div>
        <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>
          {METRIC_LABELS[metric]}
        </div>
        <div style={{ fontSize: 12, color: "#6b7280" }}>{secondary}</div>
      </div>
      <div
        style={{
          width: cfg.cardWidth,
          height: cfg.pedestalHeight,
          background: cfg.gradient,
          borderRadius: "8px 8px 0 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-fredoka)",
            fontWeight: 700,
            fontSize: 20,
            color: "rgba(255,255,255,0.9)",
          }}
        >
          #{rank}
        </span>
      </div>
    </div>
  );
}

export default function AchievementsPage() {
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [metric, setMetric] = useState<MetricKey>("totalSneezes");

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then(setData);
  }, []);

  const sorted = data
    ? [...data.people].sort((a, b) => getMetricValue(b, metric) - getMetricValue(a, metric))
    : [];

  const [first, second, third] = sorted;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(160deg, #f6f5ff 0%, #fafbff 100%)" }}>
      {/* Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          background: "rgba(255,255,255,0.85)",
          borderBottom: "1px solid #e5e7eb",
          padding: "0 24px",
          height: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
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
          <span style={{ fontSize: 20 }}>🏆</span>
          <span
            style={{
              fontFamily: "var(--font-fredoka)",
              fontWeight: 700,
              fontSize: 21,
              letterSpacing: "-0.01em",
              color: "#4338ca",
            }}
          >
            Trophies
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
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
        </div>
      </header>

      {/* Body */}
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 32px 64px",
        }}
      >
        {!data ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "60vh",
              gap: 16,
            }}
          >
            <div style={{ fontSize: 60, animation: "snz-float 3s ease-in-out infinite" }}>🏆</div>
            <div style={{ fontFamily: "var(--font-fredoka)", fontSize: 18, color: "#4338ca" }}>
              Computing leaderboard…
            </div>
          </div>
        ) : sorted.length === 0 ? (
          <>
            <div style={{ marginBottom: 28, marginTop: 32 }}>
              <div
                style={{
                  fontFamily: "var(--font-fredoka)",
                  fontWeight: 700,
                  fontSize: 32,
                  color: "#4338ca",
                }}
              >
                🏆 Hall of Fame
              </div>
              <div style={{ fontSize: 14, color: "#9ca3af", marginTop: 4 }}>
                All-time rankings and achievements
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                padding: "90px 20px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 72, animation: "snz-float 3s ease-in-out infinite" }}>🏆</div>
              <div
                style={{
                  fontFamily: "var(--font-fredoka)",
                  fontWeight: 600,
                  fontSize: 19,
                  color: "#4338ca",
                }}
              >
                No sneezers yet…
              </div>
              <div style={{ color: "#9ca3af", fontSize: 14 }}>
                Add some people on the Tracker to start earning badges!
              </div>
              <Link href="/">
                <button
                  className="snz-prim"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "10px 20px",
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
                  → Go to Tracker
                </button>
              </Link>
            </div>
          </>
        ) : (
          <>
            {/* Page title */}
            <div style={{ marginBottom: 28, marginTop: 32 }}>
              <div
                style={{
                  fontFamily: "var(--font-fredoka)",
                  fontWeight: 700,
                  fontSize: 32,
                  color: "#4338ca",
                }}
              >
                🏆 Hall of Fame
              </div>
              <div style={{ fontSize: 14, color: "#9ca3af", marginTop: 4 }}>
                All-time rankings and achievements
              </div>
            </div>

            {/* Metric Switcher */}
            <div style={{ display: "flex", gap: 8, marginBottom: 36, flexWrap: "wrap" }}>
              {METRIC_OPTIONS.map((opt) => {
                const active = metric === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setMetric(opt.id)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "8px 16px",
                      borderRadius: 999,
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                      ...(active
                        ? {
                            border: "none",
                            background: "linear-gradient(135deg, #4f46e5, #4338ca)",
                            color: "#fff",
                            boxShadow: "0 3px 10px rgba(67,56,202,0.35)",
                          }
                        : {
                            border: "1px solid #e5e7eb",
                            background: "#fff",
                            color: "#374151",
                            boxShadow: "none",
                          }),
                    }}
                  >
                    {opt.emoji} {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Podium */}
            <div style={{ marginBottom: 48 }}>
              <div
                style={{
                  fontFamily: "var(--font-fredoka)",
                  fontWeight: 600,
                  fontSize: 20,
                  color: "#374151",
                  marginBottom: 24,
                }}
              >
                Top Sneezers
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  gap: 12,
                }}
              >
                {second && <PodiumSpot person={second} rank={2} metric={metric} />}
                {first  && <PodiumSpot person={first}  rank={1} metric={metric} />}
                {third  && <PodiumSpot person={third}  rank={3} metric={metric} />}
              </div>
            </div>

            {/* Leaderboard Table */}
            <div style={{ marginBottom: 48 }}>
              <div
                style={{
                  fontFamily: "var(--font-fredoka)",
                  fontWeight: 600,
                  fontSize: 20,
                  color: "#374151",
                  marginBottom: 16,
                }}
              >
                Full Rankings
              </div>
              <div
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 12,
                  overflow: "hidden",
                  background: "#fff",
                }}
              >
                <Table>
                  <TableHeader>
                    <TableRow style={{ background: "#f9fafb" }}>
                      <TableHead style={{ width: 60, textAlign: "center" }}>Rank</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead
                        style={{
                          textAlign: "right",
                          color: metric === "totalSneezes" ? "#4338ca" : undefined,
                          fontWeight: metric === "totalSneezes" ? 700 : undefined,
                        }}
                      >
                        Total Sneezes
                      </TableHead>
                      <TableHead
                        style={{
                          textAlign: "right",
                          color: metric === "bestDay" ? "#4338ca" : undefined,
                          fontWeight: metric === "bestDay" ? 700 : undefined,
                        }}
                      >
                        Best Day
                      </TableHead>
                      <TableHead
                        style={{
                          textAlign: "right",
                          color: metric === "longestStreak" ? "#4338ca" : undefined,
                          fontWeight: metric === "longestStreak" ? 700 : undefined,
                        }}
                      >
                        Current Streak
                      </TableHead>
                      <TableHead
                        style={{
                          textAlign: "right",
                          color: metric === "sickDays" ? "#4338ca" : undefined,
                          fontWeight: metric === "sickDays" ? 700 : undefined,
                        }}
                      >
                        Threshold Breaks
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sorted.map((person, i) => (
                      <TableRow key={person.personId}>
                        <TableCell style={{ textAlign: "center" }}>
                          {i < 3 ? (
                            <span style={{ fontSize: 18 }}>{rankBadge(i)}</span>
                          ) : (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: 24,
                                height: 24,
                                borderRadius: 999,
                                background: "#f3f4f6",
                                color: "#6b7280",
                                fontFamily: "var(--font-geist-mono)",
                                fontSize: 12,
                                fontWeight: 600,
                              }}
                            >
                              {i + 1}
                            </span>
                          )}
                        </TableCell>
                        <TableCell style={{ fontWeight: 500 }}>{person.name}</TableCell>
                        <TableCell style={{ textAlign: "right" }}>{person.totalSneezes}</TableCell>
                        <TableCell style={{ textAlign: "right" }}>{person.bestDay}</TableCell>
                        <TableCell style={{ textAlign: "right" }}>
                          {person.currentStreak > 0 ? `🔥 ${person.currentStreak}` : "—"}
                        </TableCell>
                        <TableCell
                          style={{
                            textAlign: "right",
                            color: person.thresholdBreaks >= 5 ? "#f43f5e" : undefined,
                            fontWeight: person.thresholdBreaks >= 5 ? 600 : undefined,
                          }}
                        >
                          {person.thresholdBreaks}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Achievement Badges */}
            <div>
              <div
                style={{
                  fontFamily: "var(--font-fredoka)",
                  fontWeight: 600,
                  fontSize: 20,
                  color: "#374151",
                  marginBottom: 16,
                }}
              >
                🎖️ Achievement Badges
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
                  gap: 20,
                }}
              >
                {data.people.map((person) => {
                  const earned = new Set(person.achievements);
                  const earnedCount = earned.size;
                  return (
                    <div
                      key={person.personId}
                      className="snz-card"
                      style={{
                        background: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: 12,
                        padding: "20px 18px",
                        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 8,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "var(--font-fredoka)",
                            fontWeight: 600,
                            fontSize: 17,
                            color: "#111827",
                          }}
                        >
                          {person.name}
                        </span>
                        <span style={{ fontSize: 13, color: "#9ca3af" }}>
                          {earnedCount} / {ACHIEVEMENTS.length} 🏅
                        </span>
                      </div>
                      <div
                        style={{
                          width: "100%",
                          height: 4,
                          background: "#e5e7eb",
                          borderRadius: 999,
                          marginBottom: 16,
                        }}
                      >
                        <div
                          style={{
                            width: `${(earnedCount / ACHIEVEMENTS.length) * 100}%`,
                            height: "100%",
                            background: "linear-gradient(90deg, #4f46e5, #4338ca)",
                            borderRadius: 999,
                            transition: "width 0.4s ease",
                          }}
                        />
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {ACHIEVEMENTS.map((achievement) => {
                          const isEarned = earned.has(achievement.id);
                          return (
                            <span
                              key={achievement.id}
                              title={achievement.description}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5,
                                padding: "5px 10px",
                                borderRadius: 20,
                                fontSize: 12,
                                fontWeight: isEarned ? 600 : 500,
                                whiteSpace: "nowrap",
                                cursor: "default",
                                ...(isEarned
                                  ? {
                                      background: "#ede9fe",
                                      border: "1px solid #c7d2fe",
                                      color: "#4338ca",
                                    }
                                  : {
                                      background: "#f9fafb",
                                      border: "1px solid #e5e7eb",
                                      color: "#d1d5db",
                                      filter: "grayscale(1)",
                                      opacity: 0.6,
                                    }),
                              }}
                            >
                              {achievement.emoji} {achievement.label}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
