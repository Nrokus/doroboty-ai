import { UserRound, Users } from "lucide-react";
import type { Contribution } from "./model";

/**
 * Employer-only sentence about the candidate's role in the project described in the application.
 * It renders prepared scenario data. It never derives a split from free text.
 */
export function ContributionSentence({
  contribution,
  showQuote = false,
}: {
  contribution: Contribution | undefined;
  showQuote?: boolean;
}) {
  if (!contribution)
    return (
      <p className="contribution contribution-empty">
        Brak przygotowanego zdania o wkładzie dla tej aplikacji.
      </p>
    );
  if (contribution.status === "none")
    return (
      <p className="contribution contribution-empty">
        W odpowiedzi nie ma zdania o konkretnej roli kandydata w projekcie.
      </p>
    );
  return (
    <div className="contribution">
      <dl className="contribution-split">
        <div className="contribution-own">
          <dt>
            <UserRound aria-hidden="true" />
            Wkład własny
          </dt>
          <dd>{contribution.own}</dd>
        </div>
        <div className="contribution-team">
          <dt>
            <Users aria-hidden="true" />
            Wkład zespołu
          </dt>
          <dd>{contribution.team || "nie opisano w odpowiedzi."}</dd>
        </div>
      </dl>
      {showQuote && (
        <blockquote className="contribution-quote">
          <p>„{contribution.quote}”</p>
          <footer>Cytat z odpowiedzi kandydata</footer>
        </blockquote>
      )}
    </div>
  );
}

/** Splits the answer around the supporting quote so the caller can mark it. */
export function splitAtQuote(answer: string, contribution: Contribution | undefined) {
  if (contribution?.status !== "found") return null;
  const start = answer.indexOf(contribution.quote);
  if (start < 0) return null;
  return {
    before: answer.slice(0, start),
    quote: contribution.quote,
    after: answer.slice(start + contribution.quote.length),
  };
}
