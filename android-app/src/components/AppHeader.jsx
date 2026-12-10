export default function AppHeader({ eyebrow = "UNIASSIST", title, action }) {
  return (
    <header className="app-header">
      <div>
        <div className="app-eyebrow">
          <span className="app-eyebrow-dot" aria-hidden="true" />
          {eyebrow}
        </div>
        {title && <h1>{title}</h1>}
      </div>
      {action}
    </header>
  );
}
