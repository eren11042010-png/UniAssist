import AppHeader from "./AppHeader";

const ACTIVITY = [
  { title: "Chat session started", detail: "Just now", icon: "✦" },
  { title: "Task plan created", detail: "Yesterday", icon: "✓" },
  { title: "Settings reviewed", detail: "2 days ago", icon: "◎" }
];

export default function ActivityScreen() {
  return (
    <section className="screen" aria-label="Activity">
      <AppHeader eyebrow="HISTORY" title="Activity" />
      <div className="activity-list">
        {ACTIVITY.map((item) => (
          <article className="activity-card" key={item.title}>
            <div className="activity-icon">{item.icon}</div>
            <div>
              <h2>{item.title}</h2>
              <p>{item.detail}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
