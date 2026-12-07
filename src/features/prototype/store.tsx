import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { transition, type Action, type State } from "./model";
import {
  contributionScenario,
  DEMO_PERSON_ID,
  refreshPreparedSentences,
  withContributionScenario,
} from "./scenario";
import { parseState, readState, saveState, STORAGE_KEY, type StoragePort } from "./storage";
function browserStorage(): StoragePort | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function useStore() {
  const [loaded] = useState(() => readState(browserStorage()));
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(loaded.blocked);
  const latest = useRef(state);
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
  function run(action: Action) {
    try {
      commit(transition(latest.current, action));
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
  function importState(raw: string) {
    try {
      const next = parseState(raw);
      commit(next, true);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);
  // Every save writes the whole state, so a tab must adopt what another tab saved before its
  // own next save; otherwise it would silently overwrite that tab's changes. The tab keeps its
  // own selected person while that person still exists.
  useEffect(() => {
    function adopt(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;
      let next: State;
      try {
        next = refreshPreparedSentences(parseState(event.newValue));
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
    reset: () => commit(contributionScenario(), true),
    openDemo: () => {
      latest.current = withContributionScenario(latest.current);
      return run({ type: "select_person", id: DEMO_PERSON_ID });
    },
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
