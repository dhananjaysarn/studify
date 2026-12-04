import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

type Habit = { id: number; name: string; kind: string; target_per_week: number; streak: number; done_today: boolean; week_count: number };
type Expense = { id: number; amount: string; category: string; note: string; date: string };
type Wellness = { id: number; date: string; mood: number; stress: number; sleep_hours: string | null; journal: string };
const today = () => new Date().toISOString().slice(0, 10);
const inp = "rounded-lg border border-[var(--color-border)] bg-transparent px-3 py-2 text-sm";
const list = <T,>(d: unknown): T[] => (Array.isArray(d) ? d : ((d as { results?: T[] })?.results ?? []));

export default function LifeCare() {
  const [tab, setTab] = useState<"habits" | "expenses" | "wellness">("habits");
  const [habits, setHabits] = useState<Habit[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<{ total: string; by_category: { category: string; total: string }[] } | null>(null);
  const [well, setWell] = useState<Wellness[]>([]);
  const [msg, setMsg] = useState("");
  const [h, setH] = useState({ name: "", kind: "habit", target: 7 });
  const [e, setE] = useState({ amount: "", category: "Food", note: "" });
  const [w, setW] = useState({ mood: 3, stress: 3, sleep: "", journal: "" });

  const load = useCallback(async () => {
    if (!api.isConfigured) return;
    try {
      const [a, b, c, d] = await Promise.all([api.get("/life/habits/"), api.get("/life/expenses/"), api.get<typeof summary>("/life/expenses/summary/"), api.get("/life/wellness/")]);
      setHabits(list<Habit>(a)); setExpenses(list<Expense>(b)); setSummary(c); setWell(list<Wellness>(d));
    } catch { setMsg("Couldn't load your data."); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  if (!api.isConfigured) return <section className="rounded-2xl border p-4 text-sm">Habits, expenses and wellness are saved to your account. Connect the backend (set <code>VITE_API_URL</code>) to use them.</section>;

  async function run(fn: () => Promise<unknown>, ok = "") { setMsg(""); try { await fn(); if (ok) setMsg(ok); await load(); } catch (err) { setMsg(err instanceof Error ? err.message : "Something went wrong."); } }
  const todayEntry = well.find((x) => x.date === today());

  return (
    <section className="rounded-2xl border border-[var(--color-border)] p-4">
      <h2 className="text-base font-semibold">Life & Care</h2>
      <div className="mt-2 flex gap-2">{(["habits", "expenses", "wellness"] as const).map((t) => (
        <button key={t} onClick={() => setTab(t)} className={`rounded-full border px-3 py-1 text-xs capitalize ${tab === t ? "bg-[var(--color-primary)] text-white" : ""}`}>{t}</button>))}</div>
      {msg && <p className="mt-2 text-xs">{msg}</p>}

      {tab === "habits" && <div className="mt-3 space-y-2">
        <div className="flex flex-wrap gap-2">
          <input className={`${inp} flex-1`} placeholder="New habit, e.g. Read 20 min" value={h.name} onChange={(x) => setH({ ...h, name: x.target.value })} />
          <select className={inp} value={h.kind} onChange={(x) => setH({ ...h, kind: x.target.value })}><option value="habit">Habit</option><option value="wellness">Healthy habit</option><option value="fitness">Fitness goal</option></select>
          <button className="rounded-lg bg-[var(--color-primary)] px-3 text-sm text-white" onClick={() => h.name.trim() && run(() => api.post("/life/habits/", { name: h.name, kind: h.kind, target_per_week: h.target }).then(() => setH({ ...h, name: "" })))}>Add</button></div>
        {habits.length === 0 && <p className="text-sm opacity-70">No habits yet.</p>}
        {habits.map((x) => (
          <div key={x.id} className="flex items-center gap-3 rounded-xl border p-3 text-sm">
            <input type="checkbox" checked={x.done_today} onChange={() => run(() => api.post(`/life/habits/${x.id}/checkin/`, {}))} aria-label={`Done today: ${x.name}`} />
            <div className="flex-1"><p className="font-medium">{x.name}</p><p className="text-xs opacity-70">{x.streak}-day streak · {x.week_count}/{x.target_per_week} this week</p></div>
            <button className="text-xs text-red-500" onClick={() => run(() => api.delete(`/life/habits/${x.id}/`))}>Delete</button></div>))}
      </div>}

      {tab === "expenses" && <div className="mt-3 space-y-2">
        <div className="flex flex-wrap gap-2">
          <input className={`${inp} w-28`} type="number" min="0" step="0.01" placeholder="Amount" value={e.amount} onChange={(x) => setE({ ...e, amount: x.target.value })} />
          <select className={inp} value={e.category} onChange={(x) => setE({ ...e, category: x.target.value })}>{["Food", "Travel", "Books", "Fees", "Fun", "Other"].map((c) => <option key={c}>{c}</option>)}</select>
          <input className={`${inp} flex-1`} placeholder="Note (optional)" value={e.note} onChange={(x) => setE({ ...e, note: x.target.value })} />
          <button className="rounded-lg bg-[var(--color-primary)] px-3 text-sm text-white" onClick={() => run(() => api.post("/life/expenses/", { ...e, date: today() }).then(() => setE({ ...e, amount: "", note: "" })))}>Add</button></div>
        {summary && <p className="text-sm font-medium">This month: {summary.total} {summary.by_category.length > 0 && <span className="text-xs font-normal opacity-70">({summary.by_category.map((c) => `${c.category} ${c.total}`).join(", ")})</span>}</p>}
        {expenses.slice(0, 8).map((x) => <div key={x.id} className="flex justify-between rounded-lg border px-3 py-2 text-sm"><span>{x.date} · {x.category}{x.note ? ` · ${x.note}` : ""}</span><span>{x.amount} <button className="ml-2 text-xs text-red-500" onClick={() => run(() => api.delete(`/life/expenses/${x.id}/`))}>×</button></span></div>)}
      </div>}

      {tab === "wellness" && <div className="mt-3 space-y-2 text-sm">
        <p className="text-xs opacity-70">{todayEntry ? "Today's check-in is saved. Come back tomorrow." : "How are you today? Private to you."}</p>
        {!todayEntry && <>
          <label className="block text-xs">Mood: {w.mood}/5 (1 low, 5 great)<input type="range" min={1} max={5} className="w-full" value={w.mood} onChange={(x) => setW({ ...w, mood: Number(x.target.value) })} /></label>
          <label className="block text-xs">Stress: {w.stress}/5<input type="range" min={1} max={5} className="w-full" value={w.stress} onChange={(x) => setW({ ...w, stress: Number(x.target.value) })} /></label>
          <input className={`${inp} w-full`} type="number" min="0" max="24" step="0.5" placeholder="Hours slept" value={w.sleep} onChange={(x) => setW({ ...w, sleep: x.target.value })} />
          <textarea className={`${inp} w-full`} placeholder="Journal (optional)" value={w.journal} onChange={(x) => setW({ ...w, journal: x.target.value })} />
          <button className="rounded-lg bg-[var(--color-primary)] px-4 py-1.5 text-white" onClick={() => run(() => api.post("/life/wellness/", { date: today(), mood: w.mood, stress: w.stress, sleep_hours: w.sleep || null, journal: w.journal }), "Saved.")}>Save check-in</button></>}
        {w.stress >= 4 && !todayEntry && <p className="rounded-lg bg-amber-50 p-2 text-xs">High stress is common during exams. Take a 5-minute break, drink water, and talk to someone you trust. If you feel overwhelmed, reach out to your college counsellor or a local helpline.</p>}
        {well.slice(0, 7).map((x) => <p key={x.id} className="text-xs opacity-80">{x.date}: mood {x.mood}/5, stress {x.stress}/5{x.sleep_hours ? `, ${x.sleep_hours}h sleep` : ""}</p>)}
      </div>}
    </section>
  );
}
