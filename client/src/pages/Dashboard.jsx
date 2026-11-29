import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  CalendarBlank,
  ChatCircle,
  CheckCircle,
  Circle,
  Tray,
} from "@phosphor-icons/react";
import { getMatches } from "../api/matches";
import { getConversations } from "../api/messages";
import { getNotifications } from "../api/notifications";
import { listRequests } from "../api/requests";
import { listSessions } from "../api/sessions";
import { getMySkills } from "../api/skills";
import { getAvailability, getUser } from "../api/users";
import Avatar from "../components/Avatar";
import { useAuth } from "../context/AuthContext";
import { formatSession } from "../utils/person";

const panel = "rounded-(--radius-panel) border border-line bg-surface";

// Each band holds a few phrasings; NAME is replaced with the first name
const BANDS = [
  {
    until: 5,
    titles: ['Still up, NAME?', 'Burning the midnight oil, NAME?', 'Late night, NAME.'],
    summary: 'Plan tomorrow while it is quiet.',
  },
  {
    until: 8,
    titles: ['Up early, NAME.', 'Early start, NAME?', 'Good morning, NAME'],
    summary: 'A good hour to check what is on today.',
  },
  {
    until: 12,
    titles: ['Good morning, NAME', 'Morning, NAME', 'Hello, NAME'],
    summary: 'Here is what is happening on SkillLearn.',
  },
  {
    until: 17,
    titles: ['Good afternoon, NAME', 'Afternoon, NAME', 'Hello, NAME'],
    summary: 'Here is what is happening on SkillLearn.',
  },
  {
    until: 21,
    titles: ['Good evening, NAME', 'Evening, NAME', 'Welcome back, NAME'],
    summary: 'Here is where things stand today.',
  },
  {
    until: 24,
    titles: ['Still studying, NAME?', 'Good evening, NAME', 'Winding down, NAME?'],
    summary: 'Wrap up today and set up tomorrow.',
  },
];

function welcome({ hour, seed }, firstName) {
  const band = BANDS.find((b) => hour < b.until);
  const title = band.titles[Math.floor(seed * band.titles.length)];
  return { title: title.replace('NAME', firstName), summary: band.summary };
}

function Skeleton() {
  return (
    <div role="status" className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <span className="sr-only">Loading your dashboard...</span>
      {[0, 1, 2, 3].map((n) => (
        <div key={n} className={`${panel} h-52 motion-safe:animate-pulse`} />
      ))}
    </div>
  );
}

function NextUp({ next, more, meId }) {
  const base = "rounded-(--radius-panel) bg-band p-6 text-on-band sm:p-8";

  if (!next) {
    return (
      <section className={base}>
        <h2 className="text-2xl font-semibold tracking-tight">Next up</h2>
        <p className="mt-3 max-w-[44ch] text-band-soft">
          No session is booked. Once a tutor accepts your request, book a time
          from the Requests page.
        </p>
        <Link to="/requests" className="btn btn-accent mt-6">
          Open requests
        </Link>
      </section>
    );
  }

  const teaching = next.tutorId === meId;
  const other = teaching ? next.learner : next.tutor;

  return (
    <section className={base}>
      <h2 className="text-2xl font-semibold tracking-tight">Next up</h2>
      <p className="mt-4 font-display text-3xl font-bold tracking-tight tabular-nums">
        {formatSession(next.startTime, next.endTime)}
      </p>
      <p className="mt-2 text-lg">
        {teaching
          ? `You teach ${next.skill.name} to ${other.name}`
          : `${other.name} teaches you ${next.skill.name}`}
      </p>
      {next.meetingInfo && (
        <p className="mt-1 text-band-soft">{next.meetingInfo}</p>
      )}
      {more > 0 && (
        <p className="mt-1 text-sm text-band-soft">
          and {more} more upcoming {more === 1 ? "session" : "sessions"}
        </p>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link to="/sessions" className="btn btn-accent">
          View sessions
        </Link>
        <Link
          to={`/messages/${next.matchRequestId}`}
          className="font-medium underline underline-offset-4"
        >
          Message {other.name}
        </Link>
      </div>
    </section>
  );
}

function AttentionRow({ to, Icon, label, count }) {
  return (
    <li>
      <Link
        to={to}
        className="flex items-center gap-4 p-4 transition-colors duration-150 hover:bg-canvas sm:px-6"
      >
        <Icon size={22} aria-hidden="true" className="shrink-0 text-muted" />
        <span className="flex-1">{label}</span>
        {count > 0 ? (
          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-brand px-2 text-sm font-semibold text-on-brand tabular-nums">
            {count}
          </span>
        ) : (
          <span className="text-sm text-muted">All clear</span>
        )}
      </Link>
    </li>
  );
}

function TopMatches({ result }) {
  let body;

  if (!result) {
    body = (
      <p className="mt-4 text-muted">Matches could not be loaded right now.</p>
    );
  } else if (!result.hasWantedSkills) {
    body = (
      <>
        <p className="mt-4 max-w-[44ch] text-muted">
          Add what you want to learn and the tutors who teach it appear here,
          ranked for you.
        </p>
        <Link to="/skills" className="btn btn-primary mt-5">
          Add your skills
        </Link>
      </>
    );
  } else if (result.matches.length === 0) {
    body = (
      <p className="mt-4 max-w-[44ch] text-muted">
        Nobody teaches your wanted skills yet. Check back as more students join.
      </p>
    );
  } else {
    body = (
      <ol className="mt-3 divide-y divide-line">
        {result.matches.slice(0, 3).map((m, i) => (
          <li key={m.user.id} className="flex items-center gap-4 py-3">
            <Avatar name={m.user.name} src={m.user.avatarUrl} />
            <div className="min-w-0 flex-1">
              <Link
                to={`/users/${m.user.id}`}
                className="font-semibold underline-offset-4 hover:underline"
              >
                {m.user.name}
              </Link>
              <p className="truncate text-sm text-muted">
                Teaches {m.sharedSkills.map((s) => s.name).join(", ")}
              </p>
            </div>
            <p
              className={
                i === 0
                  ? "rounded-(--radius-control) bg-accent px-3 py-1 font-display text-xl font-bold tabular-nums text-on-accent"
                  : "py-1 font-display text-xl font-bold tabular-nums text-muted"
              }
            >
              <span className="sr-only">Match score </span>
              {Math.round(m.score)}
            </p>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <section className={`${panel} p-6`}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Top matches</h2>
        <Link
          to="/matches"
          className="text-sm font-medium underline underline-offset-4"
        >
          See all
        </Link>
      </div>
      {body}
    </section>
  );
}

function Checklist({ items }) {
  const done = items.filter((i) => i.done).length;

  return (
    <section className={`${panel} p-6`}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Get set up</h2>
        <p className="text-sm text-muted tabular-nums">
          {done} of {items.length} done
        </p>
      </div>
      <ul className="mt-3 divide-y divide-line">
        {items.map((item) => (
          <li key={item.label} className="py-3">
            {item.done ? (
              <p className="flex items-center gap-3 text-muted">
                <CheckCircle
                  size={22}
                  weight="fill"
                  aria-hidden="true"
                  className="shrink-0 text-brand"
                />
                <span className="line-through">{item.label}</span>
              </p>
            ) : (
              <Link
                to={item.to}
                className="flex items-center gap-3 font-medium underline-offset-4 hover:underline"
              >
                <Circle
                  size={22}
                  aria-hidden="true"
                  className="shrink-0 text-muted"
                />
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;

    // allSettled: one failing endpoint hides only its own section
    Promise.allSettled([
      listSessions("upcoming"),
      listRequests("incoming"),
      getConversations(),
      getNotifications(),
      getMatches(),
      getMySkills(),
      getAvailability(),
      getUser(user.id),
    ]).then((results) => {
      if (!active) return;
      const value = (i) =>
        results[i].status === "fulfilled" ? results[i].value : null;
      setData({
        sessions: value(0)?.sessions ?? [],
        requests: value(1)?.requests ?? [],
        conversations: value(2)?.conversations ?? [],
        notifications: value(3),
        matches: value(4),
        mySkills: value(5)?.skills,
        slots: value(6)?.slots,
        me: value(7)?.user,
      });
    });

    return () => {
      active = false;
    };
  }, [user.id]);

    const [moment] = useState(() => ({
      hour: new Date().getHours(),
      seed: Math.random(),
    }));
    const firstName = user.name.split(" ")[0];
    const hello = welcome(moment, firstName);

  let content = <Skeleton />;
  let summary = hello.summary;

  if (data) {
    const pending = data.requests.filter((r) => r.status === "pending").length;
    const unreadMessages = data.conversations.reduce(
      (sum, c) => sum + c.unread,
      0,
    );
    const unreadAlerts = data.notifications?.unreadCount ?? 0;

    if (pending > 0)
      summary = `${pending} ${pending === 1 ? "request is" : "requests are"} waiting for your answer.`;
    else if (data.sessions.length > 0)
      summary = "You have a session coming up.";

    const known = data.mySkills && data.slots;
    const items = known && [
      {
        label: "Add a skill you can teach",
        done: data.mySkills.some((s) => s.type === "offer"),
        to: "/skills",
      },
      {
        label: "Add a skill you want to learn",
        done: data.mySkills.some((s) => s.type === "want"),
        to: "/skills",
      },
      {
        label: "Set your weekly free times",
        done: data.slots.length > 0,
        to: "/skills",
      },
      { label: "Write a short bio", done: Boolean(user.bio), to: "/profile" },
    ];

    content = (
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <NextUp
          next={data.sessions[0]}
          more={Math.max(0, data.sessions.length - 1)}
          meId={user.id}
        />

        <section className={`${panel} overflow-hidden pt-6`}>
          <h2 className="px-6 text-2xl font-semibold tracking-tight">
            Needs your attention
          </h2>
          <ul className="mt-3 divide-y divide-line border-t border-line">
            <AttentionRow
              to="/requests"
              Icon={Tray}
              label="Requests to answer"
              count={pending}
            />
            <AttentionRow
              to="/messages"
              Icon={ChatCircle}
              label="Unread messages"
              count={unreadMessages}
            />
            <AttentionRow
              to="/notifications"
              Icon={Bell}
              label="Unread notifications"
              count={unreadAlerts}
            />
          </ul>
        </section>

        <TopMatches result={data.matches} />

        {items && items.some((i) => !i.done) ? (
          <Checklist items={items} />
        ) : (
          <section className={`${panel} p-6`}>
            <h2 className="text-2xl font-semibold tracking-tight">
              Your profile
            </h2>
            <p className="mt-3 text-muted tabular-nums">
              {!data.me || data.me.ratingCount === 0
                ? "No reviews yet. Your first completed session unlocks them."
                : `Rated ${data.me.avgRating} from ${data.me.ratingCount} ${data.me.ratingCount === 1 ? "review" : "reviews"}.`}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/profile" className="btn btn-quiet">
                View your profile
              </Link>
              <Link to="/sessions" className="btn btn-quiet">
                <CalendarBlank size={18} aria-hidden="true" />
                All sessions
              </Link>
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        {hello.title}
      </h1>
      <p className="mt-2 max-w-[60ch] text-muted">{summary}</p>
      {content}
    </div>
  );
}
