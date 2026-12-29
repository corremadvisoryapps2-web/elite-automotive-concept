import { describe, expect, it } from "vitest";
import { compliance, kindOf, type ComplianceInput } from "@/lib/compliance";
const base: ComplianceInput = { name: "Part", is_universal: false, installation_info: "", warranty_info: "", road_use_note: "", road_use_status: "", road_use_evidence: "", intended_use: "", noise_emission_info: "", certifications: "", authenticity_info: "", country_of_origin: "" };
const run = (more: Partial<ComplianceInput>, category: string) => compliance({ ...base, ...more }, category, "");

describe("compliance", () => {
  it("never shows an approval without proof", () => {
    expect(run({ road_use_status: "approved" }, "splitters").status).toBe("not_verified");
    expect(run({ road_use_status: "approved", road_use_evidence: "ARAI report 123, 2026" }, "splitters").status).toBe("approved");
  });
  it("shows the status early for parts that affect noise, light or safety, and stays quiet for styling", () => {
    for (const c of ["valvetronic-exhaust-systems", "air-filters", "fog-lamps", "steering-wheels", "bonnets", "car-bumpers"]) expect(run({}, c)).toMatchObject({ status: "not_verified", pro: true });
    for (const c of ["splitters", "interior-trims", "dual-tip-exhausts", "a-new-category"]) expect(run({}, c)).toMatchObject({ status: null, notice: "", pro: false });
  });
  it("treats a full muffler as an exhaust, even next to the tips", () => expect(kindOf("single-tip-exhausts", "HKS Free Flow Muffler").sensitive).toBe(true));
  it("says that a closed valve is not an approval", () => expect(run({}, "valvetronic-exhaust-systems").notice).toContain("does not make the exhaust road legal"));
  it("gives the same seven answers for every product, and more only when the owner fills them in", () => {
    for (const c of ["splitters", "bonnets", "a-new-category"]) { const { rows } = run({}, c); expect(rows).toHaveLength(7); expect(rows.every((r) => r.text)).toBe(true); }
    expect(run({ authenticity_info: "Invoice", country_of_origin: "Taiwan" }, "splitters").rows).toHaveLength(9);
  });
  it("adds the safety line when the installation text does not mention a professional", () => {
    const text = (i: string) => run({ installation_info: i }, "steering-wheels").rows.find((r) => r.label === "Installation")!.text;
    expect(text("Frame only.")).toContain("airbags"); expect(text("Fit by a professional.")).toBe("Fit by a professional.");
  });
});
