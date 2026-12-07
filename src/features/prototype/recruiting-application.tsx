import { useLayoutEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ApplicationRecord } from "./application-record";
import { nextStages, stageLabels, type Application } from "./model";
import { usePrototype } from "./store";

export function RecruitingApplication({ application }: { application: Application }) {
  const { state, run } = usePrototype();
  const [note, setNote] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const statusRef = useRef<HTMLSpanElement>(null);
  const pendingFocus = useRef(false);
  const company = state.companies.find((item) => item.id === application.companyId);
  const availableStages = nextStages[application.stage];

  useLayoutEffect(() => {
    if (pendingFocus.current) {
      statusRef.current?.focus();
      pendingFocus.current = false;
    }
  }, [application.stage]);

  return (
    <>
      <ApplicationRecord
        application={application}
        companyName={company?.name ?? ""}
        audience="employer"
        history={application.events}
        statusRef={statusRef}
        decision={
          <section className="decision-panel" aria-labelledby="decision-heading">
            <h2 id="decision-heading">Twoja decyzja</h2>
            {availableStages.length > 0 ? (
              <>
                <label htmlFor="recruiting-note">Notatka rekrutacyjna</label>
                <Textarea
                  id="recruiting-note"
                  aria-label="Notatka rekrutacyjna (widoczna pracodawcy)"
                  aria-describedby="recruiting-note-hint"
                  maxLength={12000}
                  rows={3}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Co warto sprawdzić w rozmowie?"
                />
                <p className="record-caption" id="recruiting-note-hint">
                  Widoczna tylko pracodawcy. Zapisze się w historii po zmianie etapu.
                </p>
                <div className="record-actions">
                  {availableStages.map((stage) => (
                    <Button
                      key={stage}
                      variant={stage === "rejected" ? "outline" : "default"}
                      onClick={() => {
                        if (run({ type: "stage", applicationId: application.id, stage, note })) {
                          setNote("");
                          setAnnouncement(`Zapisano etap: ${stageLabels[stage]}.`);
                          pendingFocus.current = true;
                        }
                      }}
                    >
                      {stageLabels[stage]}
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <p className="record-caption">
                {stageLabels[application.stage]}. Brak kolejnych działań w tym procesie.
              </p>
            )}
            <p role="status" className="decision-status">
              {announcement && (
                <span key={announcement}>
                  <CircleCheck aria-hidden="true" />
                  {announcement}
                </span>
              )}
            </p>
          </section>
        }
      />
    </>
  );
}
