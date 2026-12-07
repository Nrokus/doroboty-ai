import { useRef, useState, type ReactNode, type Ref } from "react";
import { BackLink } from "@/components/back-link";
import { NO_CAPTURE } from "@/lib/analytics";
import { ProcessTimeline } from "@/components/process-timeline";
import { RecordSheet } from "@/components/record-sheet";
import { CandidateAvatar } from "./candidate-avatar";
import { ContributionSentence } from "./contribution";
import { splitAtQuote, type ContributionPart } from "./contribution-quote";
import { CvAttachment } from "./cv-attachment";
import { MatchScore } from "./match-score";
import { stageLabels, type Application, type Stage } from "./model";

type RecordEvent = { stage: Stage; at: string; note?: string };
const dateFormat = new Intl.DateTimeFormat("pl-PL", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** Role controllers authorize the record and project the history before rendering. */
export function ApplicationRecord({
  application,
  companyName,
  audience,
  history,
  statusRef,
  decision,
  footer,
}: {
  application: Pick<
    Application,
    | "candidateId"
    | "candidateName"
    | "jobTitle"
    | "stage"
    | "answer"
    | "cv"
    | "score"
    | "summary"
    | "contribution"
  >;
  companyName: string;
  audience: "candidate" | "employer";
  history: RecordEvent[];
  statusRef?: Ref<HTMLSpanElement>;
  /** Employer actions, shown beside the materials so they stay in view while reading. */
  decision?: ReactNode;
  footer?: ReactNode;
}) {
  const candidate = audience === "candidate";
  const title = candidate ? application.jobTitle : application.candidateName;
  const context = candidate ? application.candidateName : application.jobTitle;
  const submitted = history[0];
  // The contribution sentence is an employer-only reading aid; candidates never see it.
  const marked = candidate ? null : splitAtQuote(application.answer, application.contribution);
  const [active, setActive] = useState<ContributionPart | null>(null);
  const answerRef = useRef<HTMLParagraphElement>(null);
  function show(part: ContributionPart) {
    setActive(part);
    const target = answerRef.current?.querySelector<HTMLElement>(`[data-part="${part}"]`);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
  }
  return (
    <article className={`recruiting-record ${NO_CAPTURE}`} data-audience={audience}>
      <header className="recruiting-header">
        <nav aria-label="Ścieżka nawigacji" className="record-breadcrumb">
          <BackLink to={candidate ? "/app/aplikacje" : "/app/kandydaci"}>
            {candidate ? "Moje aplikacje" : "Kandydaci"}
          </BackLink>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{title}</span>
        </nav>
        <div className="record-title">
          {!candidate && <CandidateAvatar name={title} />}
          <h1>{title}</h1>
        </div>
        <div className="record-meta">
          <span>
            {context} · {companyName}
          </span>
          <span className="record-stage" tabIndex={-1} ref={statusRef}>
            {stageLabels[application.stage]}
          </span>
          <MatchScore score={application.score} />
          {submitted && (
            <span>
              Złożona:{" "}
              <time dateTime={submitted.at}>{dateFormat.format(new Date(submitted.at))}</time>
            </span>
          )}
        </div>
      </header>
      <div className="recruiting-layout">
        <RecordSheet
          label={candidate ? "Twoja wysłana aplikacja" : "Materiały kandydata"}
          sections={[
            {
              value: "answer",
              label: "Odpowiedź",
              content: (
                <>
                  {!candidate && (
                    <section className="contribution-block" aria-labelledby="contribution-heading">
                      <h3 id="contribution-heading">Rola w opisanym projekcie</h3>
                      <ContributionSentence
                        contribution={application.contribution}
                        active={active}
                        onActivate={setActive}
                        onShow={show}
                      />
                      <p className="record-caption">
                        Przygotowany przykład, a nie wynik modelu AI. Dotyczy projektu opisanego w
                        tej aplikacji. Match Score pozostaje bez zmian.
                        {marked ? " Zdania źródłowe są zaznaczone w odpowiedzi poniżej." : ""}
                      </p>
                    </section>
                  )}
                  <h3>Przesłana aplikacja</h3>
                  {marked ? (
                    <p ref={answerRef} className="record-answer" data-active={active ?? undefined}>
                      {marked.map((segment, index) =>
                        segment.part ? (
                          <mark
                            key={index}
                            className="contribution-mark"
                            data-part={segment.part}
                            tabIndex={-1}
                          >
                            {segment.text}
                          </mark>
                        ) : (
                          segment.text
                        ),
                      )}
                    </p>
                  ) : (
                    <p>{application.answer}</p>
                  )}
                </>
              ),
            },
            {
              value: "cv",
              label: "CV",
              content: (
                <>
                  <h3>CV z momentu aplikowania</h3>
                  <CvAttachment
                    candidateId={application.candidateId}
                    fallbackText={application.cv}
                    layout="row"
                    preview
                  />
                </>
              ),
            },
          ]}
          footer={footer}
        />
        {decision}
        <aside className="recruiting-margin" aria-label="Historia i podsumowanie">
          <section aria-labelledby="process-heading">
            <h2 id="process-heading">Historia procesu</h2>
            <ProcessTimeline
              items={history.map((event, index) => ({
                id: `${index}-${event.at}`,
                title: stageLabels[event.stage],
                dateTime: event.at,
                content: event.note || undefined,
              }))}
            />
          </section>
          <section className="record-summary" aria-labelledby="summary-heading">
            <h2 id="summary-heading">Podsumowanie</h2>
            <p>{application.summary}</p>
          </section>
        </aside>
      </div>
    </article>
  );
}
