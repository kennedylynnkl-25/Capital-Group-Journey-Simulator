import { describe, expect, it } from "vitest";
import { PERSONAS, personaFor, SCENARIOS } from "@/lib/map/data";

describe("Audience persona destinations", () => {
  it.each([
    ["Scott", "ria-model-portfolio", undefined],
  ])("maps %s to the intended scenario and path", (name, scenario, path) => {
    expect(SCENARIOS.some((s) => s.id === scenario)).toBe(true);
    expect(personaFor(scenario, path)?.name).toBe(name);
  });

  it("retains only the source-supported teaching persona across five discussion walkthroughs", () => {
    expect(Object.values(PERSONAS).filter(persona => persona.kind === "teaching").map(persona => persona.name)).toEqual(["Scott"]);
    expect(Object.values(PERSONAS).filter(persona => persona.kind === "prompt")).toHaveLength(4);
    expect(SCENARIOS).toHaveLength(5);
  });
});