import AppHeader from "./AppHeader";

export default function SettingsScreen() {
  return (
    <section className="screen" aria-label="Settings">
      <AppHeader eyebrow="SYSTEM" title="Settings" />
      <div className="settings-profile">
        <div className="profile-orb">U</div>
        <div>
          <h2>UniAssist User</h2>
          <p>Personal assistant</p>
        </div>
      </div>
      <div className="settings-list">
        <button type="button">
          <span><strong>AI Provider</strong><small>Configure provider and model</small></span>
          <b>›</b>
        </button>
        <button type="button">
          <span><strong>Appearance</strong><small>Dark theme</small></span>
          <b>›</b>
        </button>
        <button type="button">
          <span><strong>Privacy</strong><small>Local data and permissions</small></span>
          <b>›</b>
        </button>
      </div>
    </section>
  );
}
