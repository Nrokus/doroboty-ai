import { Link, useSearchParams } from "react-router";
import { UserRound, Users } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { buttonVariants } from "@/components/ui/button";
import { NO_CAPTURE } from "@/lib/analytics";
import { CandidateAvatar } from "./candidate-avatar";
import { parseCompared } from "./compare-selection";
import { MatchScore } from "./match-score";
import { currentPerson, stageLabels } from "./model";
import { Empty, PageTitle } from "./shell";
import { usePrototype } from "./store";

/** Two or three applications side by side, in the chosen order. It does not rank or score. */
export function ComparePage() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const [params] = useSearchParams();
  const applications = parseCompared(params.get("ids")).flatMap(
    (id) => state.applications.find((x) => x.id === id && x.companyId === person.companyId) ?? [],
  );
  const back = `/app/kandydaci?wybrane=${applications.map((x) => x.id).join(",")}`;
  return (
    <>
      <nav aria-label="Ścieżka nawigacji" className="compare-back">
        <BackLink to={back}>Kandydaci</BackLink>
      </nav>
      <PageTitle>Porównanie</PageTitle>
      {applications.length < 2 ? (
        <Empty>
          <p className="mb-4">Wybierz na liście co najmniej dwie osoby do porównania.</p>
          <Link className={buttonVariants({ variant: "outline" })} to={back}>
            Wróć do kandydatów
          </Link>
        </Empty>
      ) : (
        <>
          <p className="compare-caption">
            Zdania są przygotowane ręcznie, nie tworzy ich model AI. Kolejność nie jest rankingiem.
          </p>
          <div className={`compare-grid ${NO_CAPTURE}`} data-count={applications.length}>
            {applications.map((a) => {
              const found = a.contribution?.status === "found" ? a.contribution : null;
              return (
                <article className="compare-column" key={a.id}>
                  <header>
                    <CandidateAvatar name={a.candidateName} />
                    <div>
                      <h2>{a.candidateName}</h2>
                      <p>
                        {a.jobTitle} · {stageLabels[a.stage]}
                      </p>
                      <MatchScore score={a.score} />
                    </div>
                  </header>
                  <section className="compare-own">
                    <h3>
                      <UserRound aria-hidden="true" /> Wkład własny
                    </h3>
                    <p className="sentence">
                      {found?.own ?? "Brak zdania o roli. Zapytaj o to na rozmowie."}
                    </p>
                  </section>
                  <section className="compare-team">
                    <h3>
                      <Users aria-hidden="true" /> Wkład zespołu
                    </h3>
                    <p className="sentence">{found?.team || "nie opisano w odpowiedzi."}</p>
                  </section>
                  <section className="compare-quote">
                    <h3>{found ? "Cytat z odpowiedzi" : "Odpowiedź kandydata"}</h3>
                    <p>{found ? `„${found.quote}”` : a.answer}</p>
                  </section>
                  <div className="compare-action">
                    <Link
                      className={buttonVariants()}
                      to={`/app/kandydaci/${a.id}`}
                      aria-label={`Zobacz aplikację: ${a.candidateName}`}
                    >
                      Zobacz aplikację
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
