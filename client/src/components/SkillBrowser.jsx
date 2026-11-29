import { useState } from "react";

// shortcut: skills added to teach start at Intermediate; use the panels above to pick another level
export default function SkillBrowser({ allSkills, mySkills, onAdd }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [busyKey, setBusyKey] = useState("");
  const [error, setError] = useState("");

  const categories = [
    ...new Set(allSkills.map((s) => s.category).filter(Boolean)),
  ].sort();
  const query = search.trim().toLowerCase();
  const shown = allSkills.filter(
    (s) =>
      (!category || s.category === category) &&
      (!query || s.name.toLowerCase().includes(query)),
  );
  const has = (skillId, type) =>
    mySkills.some((m) => m.skillId === skillId && m.type === type);

  async function add(skill, type) {
    setBusyKey(`${skill.id}:${type}`);
    setError("");
    try {
      await onAdd({
        name: skill.name,
        type,
        level: type === "offer" ? "intermediate" : undefined,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey("");
    }
  }

  function AddButton({ skill, type, label }) {
    if (has(skill.id, type))
      return <span className="px-3 text-sm text-muted">Added</span>;
    return (
      <button
        type="button"
        disabled={busyKey === `${skill.id}:${type}`}
        onClick={() => add(skill, type)}
        className="btn btn-quiet btn-sm"
      >
        {label}
      </button>
    );
  }

  return (
    <section className="mt-6 rounded-(--radius-panel) border border-line bg-surface p-6">
      <h2 className="text-2xl font-semibold tracking-tight">Browse skills</h2>
      <p className="mt-1 max-w-[60ch] text-muted">
        Search the list or filter by category, then add a skill to what you
        teach or want to learn.
      </p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          aria-label="Search skills"
          placeholder="Search skills"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="field h-11 flex-1"
        />
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="field h-11 sm:w-56"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {shown.length === 0 ? (
        <p className="mt-5 text-muted">
          No skills match. Add a new one with the box above.
        </p>
      ) : (
        <ul className="mt-5 max-h-96 divide-y divide-line overflow-y-auto">
          {shown.map((skill) => (
            <li
              key={skill.id}
              className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">{skill.name}</p>
                {skill.category && (
                  <p className="text-sm text-muted">{skill.category}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <AddButton skill={skill} type="offer" label="I can teach" />
                <AddButton skill={skill} type="want" label="I want to learn" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
