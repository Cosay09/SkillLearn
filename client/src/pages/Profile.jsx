import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  addMySkill,
  createSkill,
  getMySkills,
  listSkills,
  removeMySkill,
} from "../api/skills";
import { getUser, setAvatar } from "../api/users";
import AvailabilityPanel from "../components/AvailabilityPanel";
import ProfileEditor from "../components/ProfileEditor";
import ProfileHero from "../components/ProfileHero";
import ReviewList from "../components/ReviewList";
import SkillBrowser from "../components/SkillBrowser";
import SkillPanel from "../components/SkillPanel";
import { useAuth } from "../context/AuthContext";
import { resizeToAvatar } from "../utils/image";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [status, setStatus] = useState("loading"); // loading, ready or error
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [profile, setProfile] = useState(null);
  const [allSkills, setAllSkills] = useState([]);
  const [mySkills, setMySkills] = useState([]);
  const [editing, setEditing] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const fileInput = useRef(null);

  useEffect(() => {
    let active = true;

    Promise.all([getUser(user.id), listSkills(), getMySkills()])
      .then(([me, all, mine]) => {
        if (!active) return;
        setProfile(me.user);
        setAllSkills(all.skills);
        setMySkills(mine.skills);
        setStatus("ready");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [attempt, user.id]);

  function retry() {
    setStatus("loading");
    setAttempt((n) => n + 1);
  }

  // Use the skill if it exists, create it if it does not, then add it to the student
  async function addSkill({ name, type, level }) {
    let skill = allSkills.find(
      (s) => s.name.toLowerCase() === name.toLowerCase(),
    );
    if (!skill) {
      skill = (await createSkill(name)).skill;
      setAllSkills((current) =>
        [...current, skill].sort((a, b) => a.name.localeCompare(b.name)),
      );
    }
    const { skill: added } = await addMySkill({
      skillId: skill.id,
      type,
      level,
    });
    setMySkills((current) => [...current, added]);
  }

  async function removeSkill(id) {
    await removeMySkill(id);
    setMySkills((current) => current.filter((s) => s.id !== id));
  }

  async function savePhoto(image) {
    const { user: updated } = await setAvatar(image);
    updateUser(updated);
    setProfile((p) => ({ ...p, avatarUrl: updated.avatarUrl }));
  }

  async function changePhoto(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setPhotoError("");
    try {
      await savePhoto(await resizeToAvatar(file));
    } catch (err) {
      setPhotoError(err.message);
    }
  }

  if (status === "loading") {
    return (
      <p role="status" className="text-muted">
        Loading your profile...
      </p>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-(--radius-panel) border border-line bg-surface p-6">
        <p role="alert" className="text-danger">
          {error}
        </p>
        <button type="button" onClick={retry} className="btn btn-quiet mt-4">
          Try again
        </button>
      </div>
    );
  }

  const actions = (
    <>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        hidden
        onChange={changePhoto}
      />
      <button
        type="button"
        onClick={() => fileInput.current.click()}
        className="btn btn-quiet btn-sm"
      >
        {profile.avatarUrl ? "Change photo" : "Add photo"}
      </button>
      {profile.avatarUrl && (
        <button
          type="button"
          onClick={() =>
            savePhoto(null).catch((err) => setPhotoError(err.message))
          }
          className="btn btn-quiet btn-sm"
        >
          Remove photo
        </button>
      )}
      <Link to={`/users/${user.id}`} className="btn btn-quiet btn-sm">
        View as others see it
      </Link>
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="btn btn-primary btn-sm"
      >
        Edit profile
      </button>
    </>
  );

  return (
    <div>
      <ProfileHero profile={profile} actions={actions} />
      {photoError && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {photoError}
        </p>
      )}

      {editing && (
        <ProfileEditor
          profile={profile}
          onClose={() => setEditing(false)}
          onSaved={(saved) => {
            updateUser(saved);
            setProfile((p) => ({ ...p, ...saved }));
            setEditing(false);
          }}
        />
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <SkillPanel
          title="I can teach"
          hint="Students who want these skills can find you."
          emptyText="You have not added anything you can teach yet."
          type="offer"
          items={mySkills.filter((s) => s.type === "offer")}
          allSkills={allSkills}
          onAdd={addSkill}
          onRemove={removeSkill}
        />
        <SkillPanel
          title="I want to learn"
          hint="We rank tutors for these skills."
          emptyText="You have not added anything you want to learn yet."
          type="want"
          items={mySkills.filter((s) => s.type === "want")}
          allSkills={allSkills}
          onAdd={addSkill}
          onRemove={removeSkill}
        />
      </div>

      <SkillBrowser
        allSkills={allSkills}
        mySkills={mySkills}
        onAdd={addSkill}
      />
      <AvailabilityPanel initialSlots={profile.slots} />
      <ReviewList userId={user.id} />
    </div>
  );
}
