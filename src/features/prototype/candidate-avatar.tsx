/** Neutral initials. No photo or face, so appearance never enters the comparison. */
export function CandidateAvatar({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words.at(-1) : ""]
    .map((word) => word?.[0] ?? "")
    .join("");
  return (
    <span className="candidate-avatar" aria-hidden="true">
      {initials}
    </span>
  );
}
