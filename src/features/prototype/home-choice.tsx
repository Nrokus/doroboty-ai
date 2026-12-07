import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { CandidateAvatar } from "./candidate-avatar";
import { ContributionSentence } from "./contribution";
import { MatchScore } from "./match-score";
import { contributionScenario } from "./scenario";

const pair = contributionScenario().applications.filter((x) =>
  ["application-natalia", "application-jakub"].includes(x.id),
);

/** Homepage teaser: choose by Match Score alone, then see what each person did. No right answer. */
export function HomeChoice() {
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <section className="home-choice" aria-labelledby="home-choice-heading">
      <h2 id="home-choice-heading">Kogo zaprosisz na rozmowę?</h2>
      <p className="home-choice-lead">
        Te dwie osoby mają prawie ten sam Match Score. Wybierz jedną, a zobaczysz, co każda z nich
        zrobiła sama.
      </p>
      <div className="home-choice-grid">
        {pair.map((a) => (
          <div className="home-choice-card" key={a.id} data-chosen={a.id === chosen || undefined}>
            <div className="home-choice-head">
              <CandidateAvatar name={a.candidateName} />
              <div>
                <h3>{a.candidateName}</h3>
                <p>{a.jobTitle}</p>
              </div>
              <MatchScore score={a.score} />
            </div>
            {chosen && <ContributionSentence contribution={a.contribution} />}
            <Button
              variant="outline"
              aria-pressed={a.id === chosen}
              aria-label={`${a.id === chosen ? "Twój wybór" : "Wybieram"}: ${a.candidateName}`}
              onClick={() => setChosen(a.id)}
            >
              {a.id === chosen ? "Twój wybór" : "Wybieram"}
            </Button>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="home-choice-result">
        {chosen && "Podobny wynik, inny wkład. Czy teraz wybór byłby taki sam?"}
      </p>
      {chosen && (
        <Link to="/pokaz" className={buttonVariants({ size: "lg" })}>
          Zobacz kandydatów <ArrowRight />
        </Link>
      )}
      <p className="home-choice-note">Osoby i zdania są przykładowe, przygotowane ręcznie.</p>
    </section>
  );
}
