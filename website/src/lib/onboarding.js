const ONBOARDING_KEY = "uniassist:pwa:onboarding";

export function getOnboardingProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(ONBOARDING_KEY) || "{}");
    return {
      completed: Boolean(value.completed),
      step: Number.isInteger(value.step) ? value.step : 0,
      tutorialReplay: Boolean(value.tutorialReplay)
    };
  } catch {
    return { completed: false, step: 0, tutorialReplay: false };
  }
}

export function saveOnboardingProgress(progress = {}) {
  const current = getOnboardingProgress();
  const next = { ...current, ...progress };
  localStorage.setItem(ONBOARDING_KEY, JSON.stringify(next));
  return next;
}

export function completeOnboarding() {
  return saveOnboardingProgress({ completed: true, step: 5, tutorialReplay: false });
}
