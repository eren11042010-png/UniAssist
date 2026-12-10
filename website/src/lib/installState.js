let deferredPrompt = null;
const listeners = new Set();

export function getInstallState() {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  return {
    standalone,
    available: Boolean(deferredPrompt),
    platform: /Android/i.test(navigator.userAgent)
      ? "Android"
      : /Windows/i.test(navigator.userAgent)
        ? "Windows"
        : "Browser"
  };
}

export function subscribeInstallState(listener) {
  listeners.add(listener);
  function handleBeforeInstall(event) {
    event.preventDefault();
    deferredPrompt = event;
    listener(getInstallState());
  }
  function handleInstalled() {
    deferredPrompt = null;
    listener(getInstallState());
  }
  window.addEventListener("beforeinstallprompt", handleBeforeInstall);
  window.addEventListener("appinstalled", handleInstalled);
  listener(getInstallState());
  return () => {
    listeners.delete(listener);
    window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    window.removeEventListener("appinstalled", handleInstalled);
  };
}

export async function promptAppInstall() {
  if (!deferredPrompt) return { outcome: "unavailable" };
  await deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  listeners.forEach(listener => listener(getInstallState()));
  return choice;
}
