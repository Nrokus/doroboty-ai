import { describe, expect, it } from "vitest";
import { splitAtQuote } from "./contribution-quote";
import { initialState, stateSchema, transition } from "./model";
import { contributionScenario, DEMO_PERSON_ID, withContributionScenario } from "./scenario";
import { parseState, serializeState } from "./storage";

describe("contribution sentence scenario", () => {
  it("adds prepared applications with close scores to one job without changing the baseline", () => {
    const base = initialState();
    const scenario = contributionScenario();
    expect(base.applications).toHaveLength(1);
    expect(scenario.applications).toHaveLength(4);
    const job = scenario.jobs[0];
    expect(scenario.applications.every((x) => x.jobId === job.id)).toBe(true);
    expect(scenario.applications.map((x) => x.score).sort()).toEqual([72, 81, 82, 83]);
    // Match Score of the existing example is untouched.
    expect(scenario.applications.at(-1)).toMatchObject({
      id: "application-example",
      score: base.applications[0].score,
    });
  });

  it("keeps every supporting quote inside the stored answer", () => {
    for (const application of contributionScenario().applications) {
      const c = application.contribution;
      expect(c).toBeDefined();
      if (c?.status === "found") expect(application.answer).toContain(c.quote);
    }
  });

  it("completes an older save without touching the visitor's own changes", () => {
    const own = transition(
      transition(initialState(), { type: "select_person", id: DEMO_PERSON_ID }),
      { type: "stage", applicationId: "application-example", stage: "reviewed", note: "Moja" },
    );
    own.people[0].name = "Zmieniona Anna";
    const next = withContributionScenario(own);
    expect(next.applications.map((x) => x.id).sort()).toEqual(
      contributionScenario()
        .applications.map((x) => x.id)
        .sort(),
    );
    expect(next.people[0].name).toBe("Zmieniona Anna");
    const example = next.applications.find((x) => x.id === "application-example")!;
    expect(example.stage).toBe("reviewed");
    expect(example.contribution?.status).toBe("found");
    expect(withContributionScenario(next)).toEqual(next);
  });

  it("splits a marked answer into own and team parts without losing text", () => {
    const { answer, contribution } = contributionScenario().applications.find(
      (x) => x.id === "application-jakub",
    )!;
    const segments = splitAtQuote(answer, contribution)!;
    expect(segments.map((x) => x.text).join("")).toBe(answer);
    expect(segments.filter((x) => x.part).map((x) => x.part)).toEqual(["own", "team"]);
    // An older save without the team quote must not present the team's work as the candidate's.
    if (contribution?.status !== "found") throw new Error("Expected a prepared sentence");
    const legacy = splitAtQuote(answer, { ...contribution, teamQuote: undefined })!;
    expect(legacy.filter((x) => x.part).map((x) => x.part)).toEqual(["both"]);
  });

  it("rejects a team quote outside the contribution quote", () => {
    const state = contributionScenario();
    const target = state.applications.find((x) => x.id === "application-jakub")!;
    if (target.contribution?.status === "found") target.contribution.teamQuote = "Inne zdanie.";
    expect(() => stateSchema.parse(state)).toThrow();
  });

  it("rejects a quote that is not part of the answer", () => {
    const state = contributionScenario();
    const target = state.applications.find((x) => x.contribution?.status === "found")!;
    target.contribution = {
      status: "found",
      own: "zrobił wszystko.",
      team: "",
      quote: "Nie ma tego zdania.",
    };
    expect(() => stateSchema.parse(state)).toThrow();
  });

  it("gives no sentence to a live submission and still loads saves without the field", () => {
    const selected = transition(initialState(), { type: "select_person", id: "candidate-anna" });
    const live = transition(selected, {
      type: "submit",
      jobId: selected.jobs[0].id,
      notes: "",
      generated: "",
      answer: "Approved application with sufficient context.",
      consent: true,
    });
    expect(live.applications.at(-1)?.contribution).toBeUndefined();
    const legacy = JSON.parse(serializeState(initialState()));
    delete legacy.applications[0].contribution;
    expect(parseState(JSON.stringify(legacy)).applications[0].contribution).toBeUndefined();
  });

  it("lets the employer record a decision on a prepared application", () => {
    const state = transition(contributionScenario(), {
      type: "select_person",
      id: "employer-brightlabs",
    });
    const target = state.applications.find((x) => x.candidateId === "candidate-jakub")!;
    const reviewed = transition(state, {
      type: "stage",
      applicationId: target.id,
      stage: "reviewed",
      note: "",
    });
    const invited = transition(reviewed, {
      type: "stage",
      applicationId: target.id,
      stage: "interview_invited",
      note: "Sam ustalał kryteria oceny.",
    });
    const saved = parseState(serializeState(invited));
    expect(saved.applications.find((x) => x.id === target.id)?.stage).toBe("interview_invited");
    expect(saved.applications.find((x) => x.id === target.id)?.contribution?.status).toBe("found");
  });
});
