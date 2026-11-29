import { useState } from "react";
import { updateProfile } from "../api/users";
import { COVERS } from "../utils/covers";
import FormField from "./FormField";

export default function ProfileEditor({ profile, onSaved, onClose }) {
  const [form, setForm] = useState({
    name: profile.name,
    headline: profile.headline ?? "",
    department: profile.department ?? "",
    year: profile.year ?? "",
    bio: profile.bio ?? "",
    cover: profile.cover,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { user } = await updateProfile({
        name: form.name.trim(),
        headline: form.headline.trim() || null,
        department: form.department.trim() || null,
        year: form.year ? Number(form.year) : null,
        bio: form.bio.trim() || null,
        cover: form.cover,
      });
      onSaved(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="mt-6 space-y-5 rounded-(--radius-panel) border border-line bg-surface p-6 sm:p-8"
    >
      <h2 className="text-2xl font-semibold tracking-tight">Edit profile</h2>

      <FormField
        label="Name"
        name="name"
        autoComplete="name"
        value={form.name}
        onChange={change}
        required
      />
      <FormField
        label="Headline"
        hint="One line about you, for example: Third-year CSE student who loves explaining databases"
        name="headline"
        value={form.headline}
        onChange={change}
        maxLength={80}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="Department"
          name="department"
          value={form.department}
          onChange={change}
          maxLength={100}
        />
        <FormField
          as="select"
          label="Year"
          name="year"
          value={form.year}
          onChange={change}
        >
          <option value="">Not set</option>
          <option value="1">1st year</option>
          <option value="2">2nd year</option>
          <option value="3">3rd year</option>
          <option value="4">4th year</option>
        </FormField>
      </div>
      <FormField
        as="textarea"
        label="About you"
        name="bio"
        value={form.bio}
        onChange={change}
        maxLength={500}
        hint={`${form.bio.length} of 500 characters`}
      />

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Banner color</legend>
        <div className="flex flex-wrap gap-3">
          {Object.entries(COVERS).map(([key, hex]) => (
            <label key={key} className="cursor-pointer">
              <input
                type="radio"
                name="cover"
                value={key}
                checked={form.cover === key}
                onChange={change}
                className="peer sr-only"
              />
              <span
                className="block h-10 w-10 rounded-full border border-line-strong ring-offset-2 ring-offset-surface peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:ring-2 peer-focus-visible:ring-brand"
                style={{ backgroundColor: hex }}
              >
                <span className="sr-only">{key}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p
          role="alert"
          className="rounded-(--radius-control) bg-danger-wash px-3.5 py-3 text-sm text-danger"
        >
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? "Saving..." : "Save profile"}
        </button>
        <button type="button" onClick={onClose} className="btn btn-quiet">
          Close
        </button>
      </div>
    </form>
  );
}
