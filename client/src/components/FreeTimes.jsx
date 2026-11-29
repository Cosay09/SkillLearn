const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const ORDER = [6, 0, 1, 2, 3, 4, 5]; // Saturday first

export default function FreeTimes({ slots }) {
  if (slots.length === 0)
    return <p className="mt-2 text-muted">Has not shared free times yet.</p>;

  return (
    <dl className="mt-3 divide-y divide-line">
      {ORDER.filter((d) => slots.some((s) => s.dayOfWeek === d)).map((d) => (
        <div key={d} className="flex gap-4 py-2">
          <dt className="w-28 shrink-0 font-medium">{DAYS[d]}</dt>
          <dd className="text-muted tabular-nums">
            {slots
              .filter((s) => s.dayOfWeek === d)
              .sort((a, b) => a.startTime.localeCompare(b.startTime))
              .map((s) => `${s.startTime} to ${s.endTime}`)
              .join(", ")}
          </dd>
        </div>
      ))}
    </dl>
  );
}
