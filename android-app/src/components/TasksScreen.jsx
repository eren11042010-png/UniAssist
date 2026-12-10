import AppHeader from "./AppHeader";

const TASKS = [
  { title: "Review application progress", meta: "Today", status: "In progress" },
  { title: "Prepare tomorrow's study plan", meta: "Tomorrow", status: "Draft" },
  { title: "Organize important information", meta: "This week", status: "New" }
];

export default function TasksScreen() {
  return (
    <section className="screen" aria-label="Tasks">
      <AppHeader eyebrow="WORKSPACE" title="Tasks" />
      <div className="section-summary">
        <span>ACTIVE PLAN</span>
        <strong>3 tasks</strong>
      </div>
      <div className="task-list">
        {TASKS.map((task, index) => (
          <article className="task-card" key={task.title}>
            <button type="button" className="task-check" aria-label={`Complete ${task.title}`}>
              {index === 0 ? "✓" : ""}
            </button>
            <div>
              <h2>{task.title}</h2>
              <p>{task.meta} · {task.status}</p>
            </div>
            <button type="button" className="task-more" aria-label={`More options for ${task.title}`}>•••</button>
          </article>
        ))}
      </div>
    </section>
  );
}
