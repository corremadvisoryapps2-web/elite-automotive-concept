"use client";
import { useState } from "react";
import { saveStudioLimits } from "@/lib/actions/studio";
import { ActionForm } from "./ui";

const QUICK = [0, 15, 30, 50, 100], COST = 6;
export function StudioLimitForm({ daily, visitor }: { daily: number; visitor: number }) {
  const [day, setDay] = useState(String(daily)), n = Number(day);
  return (
    <ActionForm action={saveStudioLimits} submit="Save Limit" className="space-y-6">
      <div><label htmlFor="daily_limit" className="label">All customers together, new pictures a day</label>
        <input id="daily_limit" name="daily_limit" type="number" inputMode="numeric" min={0} max={500} required value={day} onChange={(e) => setDay(e.target.value)} className="field max-w-40 text-lg" />
        <div role="group" aria-label="Quick choices" className="mt-3 flex flex-wrap gap-2">{QUICK.map((q) => <button key={q} type="button" aria-pressed={day === String(q)} onClick={() => setDay(String(q))} className={`btn ${day === String(q) ? "bg-white text-midnight" : "btn-outline"}`}>{q || "Stop"}</button>)}</div>
        <p className="hint" role="status">{day === "" || !Number.isInteger(n) || n < 0 ? "Write a whole number." : n === 0 ? "No new pictures. Pictures made before still show for free." : `Costs at most about ₹${(n * COST).toLocaleString("en-IN")} a day, if every picture is used.`}</p></div>
      <div><label htmlFor="visitor_limit" className="label">One customer, new pictures a day</label>
        <input id="visitor_limit" name="visitor_limit" type="number" inputMode="numeric" min={1} max={100} required defaultValue={visitor} className="field max-w-40 text-lg" />
        <p className="hint">Keep this lower than the number above, so one person cannot use all the pictures.</p></div>
    </ActionForm>
  );
}
