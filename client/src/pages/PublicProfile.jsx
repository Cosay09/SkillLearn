import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { SealCheck } from "@phosphor-icons/react";
import { getUser } from "../api/users";
import EmptyState from "../components/EmptyState";
import FreeTimes from "../components/FreeTimes";
import ProfileHero from "../components/ProfileHero";
import RequestForm from "../components/RequestForm";
import ReviewList from "../components/ReviewList";
import SkillTag from "../components/SkillTag";
import { useAuth } from "../context/AuthContext";

const LEVEL_LABEL = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};
const LEVEL_ORDER = { advanced: 0, intermediate: 1, beginner: 2 };
const panel = "rounded-(--radius-panel) border border-line bg-surface p-6";

function SkillList({ title, skills }) {
  return (
    <>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <li key={skill.id}>
            <SkillTag name={skill.name} detail={LEVEL_LABEL[skill.level]} />
          </li>
        ))}
      </ul>
    </>
  );
}

function ProfileView({ id }) {
  const { user: me } = useAuth();
  const [status, setStatus] = useState("loading"); // loading, ready, missing or error
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(null);
  const [requested, setRequested] = useState([]);

  useEffect(() => {
    let active = true;

    getUser(id)
      .then(({ user }) => {
        if (!active) return;
        setProfile(user);
        setRequested(user.requestedSkillIds);
        setStatus("ready");
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404 || err.status === 400) {
          setStatus("missing");
        } else {
          setError(err.message);
          setStatus("error");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (status === "loading") {
    return (
      <p role="status" className="text-muted">
        Loading profile...
      </p>
    );
  }

  if (status === "missing") {
    return (
      <EmptyState
        title="Student not found"
        action={
          <Link to="/matches" className="btn btn-primary">
            Find a tutor
          </Link>
        }
      >
        This profile does not exist, or the student has not finished signing up.
      </EmptyState>
    );
  }

  if (status === "error") {
    return (
      <p role="alert" className="text-danger">
        {error}
      </p>
    );
  }

  const isMe = me.id === profile.id;
  const firstName = profile.name.split(" ")[0];
  const offered = profile.userSkills
    .map((e) => ({ id: e.skill.id, name: e.skill.name, level: e.level }))
    .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
  const expert = offered.filter((s) => s.level === "advanced");
  const others = offered.filter((s) => s.level !== "advanced");
  const available = offered.filter((s) => !requested.includes(s.id));

  return (
    <div>
      <Link
        to="/matches"
        className="text-sm font-medium text-muted hover:text-ink"
      >
        Back to matches
      </Link>

      <div className="mt-4">
        <ProfileHero profile={profile} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div>
          <section className={panel}>
            {offered.length === 0 && (
              <p className="text-muted">
                Has not listed any skills to teach yet.
              </p>
            )}
            {expert.length > 0 && (
              <SkillList title="Expert in" skills={expert} />
            )}
            {others.length > 0 && (
              <div className={expert.length > 0 ? "mt-6" : ""}>
                <SkillList
                  title={expert.length > 0 ? "Also teaches" : "Can teach"}
                  skills={others}
                />
              </div>
            )}
          </section>

          <section className={`${panel} mt-6`}>
            <h2 className="text-xl font-semibold tracking-tight">
              Usually free
            </h2>
            <FreeTimes slots={profile.slots} />
          </section>

          <ReviewList userId={profile.id} />
        </div>

        <aside className={`${panel} lg:sticky lg:top-6`}>
          <h2 className="text-xl font-semibold tracking-tight">
            {isMe
              ? "This is your public page"
              : `Ask ${firstName} to teach you`}
          </h2>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            <SealCheck
              size={18}
              weight="fill"
              aria-hidden="true"
              className="shrink-0 text-brand"
            />
            Verified university student
          </p>

          <div className="mt-5">
            {isMe ? (
              <Link to="/profile" className="btn btn-quiet">
                Edit your profile
              </Link>
            ) : available.length > 0 ? (
              <RequestForm
                receiverId={profile.id}
                skills={available}
                onSent={(skillId) =>
                  setRequested((current) => [...current, skillId])
                }
              />
            ) : offered.length > 0 ? (
              <p role="status" className="text-sm font-medium text-brand">
                Request sent. Follow it on the{" "}
                <Link to="/requests" className="underline underline-offset-4">
                  Requests
                </Link>{" "}
                page.
              </p>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function PublicProfile() {
  const { id } = useParams();
  return <ProfileView key={id} id={id} />;
}
