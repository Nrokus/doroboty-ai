import { usePostHog } from "@posthog/react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  currentPerson,
  initialState,
  transition,
  type Action,
  type Person,
  type State,
} from "./model";
import { contributionScenario } from "./scenario";
import { parseState, readState, saveState, STORAGE_KEY, type StoragePort } from "./storage";
function browserStorage(): StoragePort | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function useStore() {
  const posthog = usePostHog();
  const posthogEnabled = Boolean(
    import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN && import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
  );
  const [loaded] = useState(() => readState(browserStorage()));
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(loaded.blocked);
  const latest = useRef(state);
  const restoredIdentity = useRef(false);

  function identify(person: Person) {
    if (!posthogEnabled) return;
    posthog.identify(person.id, { name: person.name, role: person.role });
  }

  function logPrototypeLifecycle(message: string, attributes: Record<string, string | boolean>) {
    if (!posthogEnabled) return;
    posthog.logger.info(message, attributes);
  }

  function commit(next: State, replace = false) {
    latest.current = next;
    setState(next);
    setError("");
    if (blocked && !replace) return;
    try {
      saveState(browserStorage(), next);
      setIssue("");
      if (replace) setBlocked(false);
    } catch (e) {
      setIssue((e as Error).message);
    }
  }

  function captureAction(action: Action, next: State, isNewJob = false) {
    if (!posthogEnabled) return;

    if (action.type === "select_person") {
      const person = currentPerson(next);
      if (person) posthog.capture("person_selected", { role: person.role });
      return;
    }

    if (action.type === "profile") {
      posthog.capture("profile_saved");
      return;
    }

    if (action.type === "toggle_saved") {
      const person = currentPerson(next);
      const job = next.jobs.find((item) => item.id === action.jobId);
      const saved = next.saved.some(
        (item) => item.candidateId === person?.id && item.jobId === action.jobId,
      );
      if (job) posthog.capture("job_saved", { job_id: job.id, category: job.category, saved });
      return;
    }

    if (action.type === "draft" || action.type === "submit") {
      const job = next.jobs.find((item) => item.id === action.jobId);
      if (!job) return;
      if (action.type === "draft") {
        posthog.capture("application_draft_saved", { job_id: job.id, category: job.category });
      } else {
        posthog.capture("application_submitted", { job_id: job.id, category: job.category });
        logPrototypeLifecycle("prototype application submitted", { category: job.category });
      }
      return;
    }

    if (action.type === "stage" || action.type === "withdraw") {
      const application = next.applications.find((item) => item.id === action.applicationId);
      const job = next.jobs.find((item) => item.id === application?.jobId);
      if (!application || !job) return;
      if (action.type === "stage") {
        posthog.capture("application_stage_updated", {
          job_id: job.id,
          category: job.category,
          stage: application.stage,
        });
      } else {
        posthog.capture("application_withdrawn", {
          job_id: job.id,
          category: job.category,
          stage: application.stage,
        });
      }
      return;
    }

    if (action.type === "publish") {
      posthog.capture("job_published", {
        job_id: action.job.id,
        category: action.job.category,
        is_new: isNewJob,
      });
      logPrototypeLifecycle("prototype job published", {
        category: action.job.category,
        is_new: isNewJob,
      });
      return;
    }

    if (action.type === "company") posthog.capture("company_profile_saved");
  }

  function run(action: Action) {
    try {
      const previousPerson = currentPerson(latest.current);
      const isNewJob =
        action.type === "publish" && !latest.current.jobs.some((item) => item.id === action.job.id);
      const next = transition(latest.current, action);
      const selectedPerson = action.type === "select_person" ? currentPerson(next) : null;

      if (
        action.type === "select_person" &&
        previousPerson?.id !== selectedPerson?.id &&
        previousPerson &&
        posthogEnabled
      )
        posthog.reset();

      commit(next);
      if (selectedPerson) identify(selectedPerson);
      captureAction(action, next, isNewJob);
      return true;
    } catch (e) {
      setError(
        e instanceof Error && e.name !== "ZodError"
          ? e.message
          : "Sprawdź poprawność i długość wprowadzonych danych.",
      );
      return false;
    }
  }
  function replaceState(next: State) {
    const previousPerson = currentPerson(latest.current);
    const nextPerson = currentPerson(next);
    if (previousPerson && previousPerson.id !== nextPerson?.id && posthogEnabled) posthog.reset();
    commit(next, true);
    if (nextPerson) identify(nextPerson);
  }
  function importState(raw: string) {
    try {
      replaceState(parseState(raw));
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  useEffect(() => {
    if (restoredIdentity.current) return;
    const person = currentPerson(loaded.state);
    if (person && posthogEnabled)
      posthog.identify(person.id, { name: person.name, role: person.role });
    restoredIdentity.current = true;
  }, [loaded.state, posthog, posthogEnabled]);
  // Every save writes the whole state, so a tab must adopt what another tab saved before its
  // own next save; otherwise it would silently overwrite that tab's changes. The tab keeps its
  // own selected person while that person still exists.
  useEffect(() => {
    function adopt(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;
      let next: State;
      try {
        next = parseState(event.newValue);
      } catch {
        return; // An unreadable value from another tab never replaces this tab's state.
      }
      const own = latest.current.activePersonId;
      if (own !== null && next.people.some((x) => x.id === own))
        next = { ...next, activePersonId: own };
      latest.current = next;
      setState(next);
      setIssue("");
      setBlocked(false);
    }
    window.addEventListener("storage", adopt);
    return () => window.removeEventListener("storage", adopt);
  }, []);
  return {
    state,
    issue,
    error,
    blocked,
    original: loaded.original,
    run,
    importState,
    clearError: () => setError(""),
    reset: () => replaceState(initialState()),
    loadContributionScenario: () => replaceState(contributionScenario()),
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
export function PrototypeProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function usePrototype() {
  const store = useContext(Context);
  if (!store) throw new Error("PrototypeProvider is required");
  return store;
}
