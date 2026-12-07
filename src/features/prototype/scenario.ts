import { initialState, stateSchema, type Contribution, type State } from "./model";

/**
 * Prepared scenario for the contribution sentence: several applications to one job with
 * close Match Scores. Every value is synthetic scenario data; nothing is computed by a model.
 * The baseline (initialState) stays unchanged; this scenario is what a first visit and a reset
 * start from.
 */
type Prepared = {
  id: string;
  name: string;
  headline: string;
  bio: string;
  location: string;
  cv: string;
  score: number;
  summary: string;
  answer: string;
  contribution: Contribution;
  at: string;
};

const prepared: Prepared[] = [
  {
    id: "candidate-natalia",
    name: "Natalia Sowa",
    headline: "Product Specialist · wdrożenia AI",
    bio: "Wspieram zespoły wdrożeniowe w pracy z klientami.",
    location: "Warszawa",
    cv: "Natalia Sowa — Product Specialist\n2022–2026: wsparcie wdrożeń narzędzi AI u klientów. Warsztaty z zespołami operacyjnymi, przygotowanie materiałów i prezentacji wyników.\nUmiejętności: facylitacja, dokumentacja, współpraca z zespołem produktowym.",
    score: 83,
    summary:
      "Doświadczenie we wdrożeniach narzędzi AI i pracy z klientami. Warto porozmawiać o zakresie własnych decyzji.",
    answer:
      "Pracowałam przy wdrożeniu asystenta do obsługi zgłoszeń dla zespołu operacyjnego. Uczestniczyłam w warsztatach z użytkownikami i przygotowałam prezentację wyników dla zarządu. Priorytety i zakres wdrożenia ustalał product lead. Chętnie opowiem o przebiegu projektu i współpracy z zespołem.",
    contribution: {
      status: "found",
      own: "uczestniczyła w warsztatach z użytkownikami i przygotowała prezentację wyników dla zarządu.",
      team: "priorytety i zakres wdrożenia ustalał product lead.",
      quote:
        "Uczestniczyłam w warsztatach z użytkownikami i przygotowałam prezentację wyników dla zarządu. Priorytety i zakres wdrożenia ustalał product lead.",
      teamQuote: "Priorytety i zakres wdrożenia ustalał product lead.",
    },
    at: "2026-11-03T10:15:00.000Z",
  },
  {
    id: "candidate-jakub",
    name: "Jakub Wrona",
    headline: "Product Manager · wyszukiwanie i dokumenty",
    bio: "Prowadzę produkty oparte na wyszukiwaniu w dokumentach.",
    location: "Wrocław",
    cv: "Jakub Wrona — Product Manager\n2021–2026: wyszukiwarka dokumentów dla zespołów finansowych. Rozmowy z użytkownikami, kryteria oceny wyników, kolejność wdrożeń.\nUmiejętności: discovery, ewaluacja wyników, praca z zespołem inżynierów.",
    score: 82,
    summary:
      "Doświadczenie w produktach opartych na wyszukiwaniu w dokumentach. Warto porozmawiać o sposobie oceny wyników.",
    answer:
      "Chodzi o wyszukiwarkę dokumentów dla zespołu finansowego. Sam przeprowadziłem rozmowy z użytkownikami, ustaliłem kryteria oceny wyników i zdecydowałem o kolejności wdrożenia. Model i integrację zbudował zespół inżynierów. Mogę pokazać, jak sprawdzaliśmy, czy wyniki pomagają w pracy.",
    contribution: {
      status: "found",
      own: "przeprowadził rozmowy z użytkownikami, ustalił kryteria oceny wyników i zdecydował o kolejności wdrożenia.",
      team: "model i integrację zbudował zespół inżynierów.",
      quote:
        "Sam przeprowadziłem rozmowy z użytkownikami, ustaliłem kryteria oceny wyników i zdecydowałem o kolejności wdrożenia. Model i integrację zbudował zespół inżynierów.",
      teamQuote: "Model i integrację zbudował zespół inżynierów.",
    },
    at: "2026-11-03T12:40:00.000Z",
  },
  {
    id: "candidate-piotr",
    name: "Piotr Lis",
    headline: "Product Owner · automatyzacja procesów",
    bio: "Rozwijam narzędzia dla zespołów operacyjnych.",
    location: "Gdańsk",
    cv: "Piotr Lis — Product Owner\n2020–2026: rozwój narzędzi dla zespołów operacyjnych, praca z backlogiem i interesariuszami.\nUmiejętności: priorytetyzacja, komunikacja, współpraca z zespołami technicznymi.",
    score: 81,
    summary:
      "Doświadczenie w narzędziach dla zespołów operacyjnych. Warto poprosić o konkretny przykład projektu.",
    answer:
      "Łączę praktyczną znajomość rozwiązań AI z pracą zespołową i orientacją na wynik. Uczestniczyłem w przygotowaniu i doskonaleniu rozwiązań, uwzględniając potrzeby użytkowników oraz ograniczenia danych. Potrafię współpracować z osobami technicznymi i biznesowymi. Chętnie przedstawię konkretny przykład podczas rozmowy.",
    contribution: { status: "none" },
    at: "2026-11-04T08:05:00.000Z",
  },
];

export function contributionScenario(): State {
  const state = initialState();
  const job = state.jobs[0];
  // The baseline application of Marek Nowak gets its prepared sentence only in this scenario,
  // so the project baseline (and tests that edit its answer) stay unchanged.
  state.applications[0].contribution = {
    status: "found",
    own: "poprowadził badania z użytkownikami i wdrożenie.",
    team: "",
    quote:
      "Poprowadziłem badania z użytkownikami i wdrożenie, które skróciło czas odpowiedzi o 25%.",
  };
  const [example] = state.applications.splice(0);
  for (const item of prepared) {
    state.people.push({
      id: item.id,
      role: "candidate",
      name: item.name,
      headline: item.headline,
      bio: item.bio,
      location: item.location,
      cv: item.cv,
      exampleScore: item.score,
      exampleSummary: item.summary,
    });
    state.applications.push({
      id: `application-${item.id.replace("candidate-", "")}`,
      candidateId: item.id,
      jobId: job.id,
      companyId: job.companyId,
      jobTitle: job.title,
      candidateName: item.name,
      cv: item.cv,
      answer: item.answer,
      sourceNotes: "",
      generatedAnswer: "",
      score: item.score,
      summary: item.summary,
      contribution: item.contribution,
      stage: "submitted",
      events: [{ stage: "submitted", at: item.at, note: "" }],
    });
  }
  // Highest example scores first, so the two applications worth comparing open the list.
  state.applications.push(example);
  return stateSchema.parse(state);
}

/** The employer persona whose candidate list shows the contribution sentences. */
export const DEMO_PERSON_ID = "employer-brightlabs";

/**
 * Brings prepared sentences stored by an earlier version up to date, so a returning visitor sees
 * the same parts and colors as a new one. Adds no records and leaves edited applications alone.
 */
export function refreshPreparedSentences(state: State): State {
  const scenario = contributionScenario();
  let changed = false;
  const applications = state.applications.map((x) => {
    const source = scenario.applications.find((y) => y.id === x.id)?.contribution;
    const stored = x.contribution;
    if (
      source?.status !== "found" ||
      stored?.status !== "found" ||
      stored.quote !== source.quote ||
      stored.teamQuote === source.teamQuote
    )
      return x;
    changed = true;
    return { ...x, contribution: source };
  });
  return changed ? { ...state, applications } : state;
}

/**
 * Adds whatever the prepared scenario is missing from an existing save, without removing or
 * changing the visitor's own data. An incompatible save is returned as it is.
 */
export function withContributionScenario(state: State): State {
  const scenario = contributionScenario();
  const missing = scenario.applications.filter(
    (x) =>
      !state.applications.some(
        (y) => y.id === x.id || (y.candidateId === x.candidateId && y.jobId === x.jobId),
      ),
  );
  const next = {
    ...state,
    people: [
      ...state.people,
      ...scenario.people.filter((x) => !state.people.some((y) => y.id === x.id)),
    ],
    applications: [
      ...missing,
      ...state.applications.map((x) => {
        const source = scenario.applications.find((y) => y.id === x.id);
        // Only an unedited prepared application gets the current prepared sentence.
        return source?.contribution && x.answer === source.answer
          ? { ...x, contribution: source.contribution }
          : x;
      }),
    ],
  };
  const parsed = stateSchema.safeParse(next);
  return parsed.success ? parsed.data : state;
}
