import { useEffect, useState } from "react";
import { promptAppInstall, subscribeInstallState } from "../lib/installState";

export default function AppInstallStatus({ compact = false }) {
  const [state, setState] = useState({
    standalone: false,
    available: false,
    platform: "Browser"
  });

  useEffect(() => subscribeInstallState(setState), []);

  return (
    <div className={compact ? "install-status compact" : "install-status"}>
      <span className={state.standalone ? "install-dot installed" : "install-dot"} />
      <div>
        <strong>{state.standalone ? "App installed" : "Browser version"}</strong>
        {!compact && <small>{state.platform} · {state.available ? "Install available" : "PWA install may be in browser menu"}</small>}
      </div>
      {!state.standalone && state.available && (
        <button type="button" onClick={() => promptAppInstall()}>
          Install
        </button>
      )}
    </div>
  );
}
