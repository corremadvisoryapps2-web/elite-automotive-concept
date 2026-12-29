"use server";
import { z } from "zod";
import { authorise } from "../auth";
import { forgetRefused, studioLimits } from "../studio-limit";
import type { ActionState } from "../types";
import { check, run } from "./helpers";

const whole = (name: string, min: number, max: number) => z.string().trim().regex(/^\d+$/, `${name}: please write a whole number.`).transform(Number).refine((n) => n >= min && n <= max, `${name}: choose a number from ${min} to ${max}.`);
export async function saveStudioLimits(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("super");
    const v = z.object({ daily_limit: whole("All customers together", 0, 500), visitor_limit: whole("One customer", 1, 100) }).parse(Object.fromEntries(form)), old = await studioLimits();
    check(await db.from("studio_settings").update(v).eq("id", 1).select("id").single());
    await forgetRefused(old);
    return { message: v.daily_limit ? `Saved. At most ${v.daily_limit} new pictures a day from now on.` : "Saved. No new pictures are made from now on." };
  });
}
