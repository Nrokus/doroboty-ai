import { UserRound, Users } from "lucide-react";
import type { Contribution } from "./model";
import type { ContributionPart } from "./contribution-quote";

/**
 * Employer-only sentence about the candidate's role in the project described in the application.
 * It renders prepared scenario data. It never derives a split from free text.
 * With `onShow`, each part that has its own quote can point at it in the answer.
 */
export function ContributionSentence({
  contribution,
  active = null,
  onActivate,
  onShow,
}: {
  contribution: Contribution | undefined;
  active?: ContributionPart | null;
  onActivate?: (part: ContributionPart | null) => void;
  onShow?: (part: ContributionPart) => void;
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
  const parts = [
    {
      part: "own" as const,
      label: "Wkład własny",
      Icon: UserRound,
      text: contribution.own,
      linked: !contribution.team || !!contribution.teamQuote,
    },
    {
      part: "team" as const,
      label: "Wkład zespołu",
      Icon: Users,
      text: contribution.team || "nie opisano w odpowiedzi.",
      linked: !!contribution.teamQuote,
    },
  ];
  return (
    <div className="contribution">
      <dl className="contribution-split">
        {parts.map(({ part, label, Icon, text, linked }) => (
          <div
            key={part}
            className={`contribution-${part}`}
            data-active={(linked && active === part) || undefined}
            onMouseEnter={linked ? () => onActivate?.(part) : undefined}
            onMouseLeave={linked ? () => onActivate?.(null) : undefined}
          >
            <dt>
              <Icon aria-hidden="true" />
              {label}
            </dt>
            <dd>
              <span className="sentence">{text}</span>
              {onShow && linked && (
                <button
                  type="button"
                  className="contribution-show"
                  aria-label={`Pokaż w odpowiedzi: ${label}`}
                  onClick={() => onShow(part)}
                >
                  Pokaż w odpowiedzi
                </button>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
