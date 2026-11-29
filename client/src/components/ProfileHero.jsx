import { coverColor } from "../utils/covers";
import { describePerson, formatMonth } from "../utils/person";
import Avatar from "./Avatar";
import RatingSummary from "./RatingSummary";

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function ProfileHero({ profile, actions }) {
  const { stats } = profile;
  const facts = [
    stats.sessionsTaught > 0
      ? `Taught ${plural(stats.sessionsTaught, "session")} to ${plural(stats.learnersHelped, "student")}.`
      : null,
    `Member since ${formatMonth(profile.createdAt)}.`,
  ].filter(Boolean);

  return (
    <section className="overflow-hidden rounded-(--radius-panel) border border-line bg-surface">
      <div
        className="h-28 sm:h-36"
        style={{ backgroundColor: coverColor(profile.cover) }}
      />
      <div className="px-6 pb-6 sm:px-8 sm:pb-8">
        <div className="-mt-14 flex flex-wrap items-end justify-between gap-4">
          <Avatar
            name={profile.name}
            src={profile.avatarUrl}
            size="xl"
            label={profile.name}
            className="ring-4 ring-surface"
          />
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          {profile.name}
        </h1>
        {profile.headline && (
          <p className="mt-1 max-w-[60ch] text-lg">{profile.headline}</p>
        )}
        <p className="mt-1 text-muted">
          {describePerson(profile) || "University student"}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3">
          <RatingSummary avg={profile.avgRating} count={profile.ratingCount} />
          <p className="text-sm text-muted">{facts.join(" ")}</p>
        </div>

        {profile.bio && <p className="mt-5 max-w-[65ch]">{profile.bio}</p>}
      </div>
    </section>
  );
}
