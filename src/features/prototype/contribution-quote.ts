import type { Contribution } from "./model";

export type ContributionPart = "own" | "team";
type AnswerSegment = { text: string; part?: ContributionPart | "both" };

/** Splits the answer into plain and supporting segments, so the caller can mark the latter. */
export function splitAtQuote(
  answer: string,
  contribution: Contribution | undefined,
): AnswerSegment[] | null {
  if (contribution?.status !== "found") return null;
  const { quote, team, teamQuote } = contribution;
  const start = answer.indexOf(quote);
  if (start < 0) return null;
  const at = teamQuote ? quote.indexOf(teamQuote) : -1;
  const marked: AnswerSegment[] =
    teamQuote && at >= 0
      ? [
          { text: quote.slice(0, at), part: "own" },
          { text: teamQuote, part: "team" },
          { text: quote.slice(at + teamQuote.length), part: "own" },
        ]
      : [{ text: quote, part: team ? "both" : "own" }];
  return [
    { text: answer.slice(0, start) },
    ...marked,
    { text: answer.slice(start + quote.length) },
  ].filter((segment) => segment.text);
}
