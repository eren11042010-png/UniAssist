import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const websiteDir = path.resolve(testDir, "..");
const publicDir = path.join(websiteDir, "public");

test("PWA manifest is standalone and correctly named", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(publicDir, "manifest.webmanifest"), "utf8")
  );
  assert.equal(manifest.name, "UniAssist");
  assert.equal(manifest.short_name, "UniAssist");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/assistant");
  assert.equal(manifest.theme_color, "#050914");
  assert.ok(manifest.icons.length >= 3);
});

test("PWA offline fallback and icons exist", () => {
  assert.equal(fs.existsSync(path.join(publicDir, "offline.html")), true);
  assert.equal(fs.existsSync(path.join(publicDir, "icons", "icon-192.svg")), true);
  assert.equal(fs.existsSync(path.join(publicDir, "icons", "icon-512.svg")), true);
  assert.equal(fs.existsSync(path.join(publicDir, "icons", "icon-maskable-512.svg")), true);
});

test("service worker excludes private API routes from cache", () => {
  const serviceWorker = fs.readFileSync(path.join(publicDir, "sw.js"), "utf8");
  assert.match(serviceWorker, /request\.method !== "GET"/);
  assert.match(serviceWorker, /\/chat/);
  assert.match(serviceWorker, /\/plan/);
  assert.match(serviceWorker, /\/vision/);
  assert.match(serviceWorker, /offline\.html/);
});

test("main app registers the service worker only in production", () => {
  const main = fs.readFileSync(path.join(websiteDir, "src", "main.jsx"), "utf8");
  assert.match(main, /navigator\.serviceWorker\.register\("\/sw\.js"\)/);
  assert.match(main, /import\.meta\.env\.PROD/);
});

test("onboarding, tutorial and help routes are registered", () => {
  const app = fs.readFileSync(path.join(websiteDir, "src", "App.jsx"), "utf8");
  assert.match(app, /\/welcome/);
  assert.match(app, /\/onboarding/);
  assert.match(app, /\/tutorial/);
  assert.match(app, /\/help/);
  assert.match(app, /\/getting-started/);
});

test("onboarding and help implementation files exist", () => {
  assert.equal(fs.existsSync(path.join(websiteDir, "src", "pages", "WelcomePage.jsx")), true);
  assert.equal(fs.existsSync(path.join(websiteDir, "src", "pages", "OnboardingWizard.jsx")), true);
  assert.equal(fs.existsSync(path.join(websiteDir, "src", "pages", "TutorialPage.jsx")), true);
  assert.equal(fs.existsSync(path.join(websiteDir, "src", "pages", "HelpCenterPage.jsx")), true);
  assert.equal(fs.existsSync(path.join(websiteDir, "src", "pages", "GettingStartedPage.jsx")), true);
});

test("manifest and download experience expose install status support", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(publicDir, "manifest.webmanifest"), "utf8")
  );
  assert.equal(manifest.id, "/assistant");
  assert.equal(manifest.display, "standalone");

  const app = fs.readFileSync(path.join(websiteDir, "src", "App.jsx"), "utf8");
  assert.match(app, /Get UniAssist/);
  assert.match(app, /Coming soon/);

  const installState = fs.readFileSync(
    path.join(websiteDir, "src", "lib", "installState.js"),
    "utf8"
  );
  assert.match(installState, /beforeinstallprompt/);
  assert.match(installState, /appinstalled/);
});

test("existing website is configured for Capacitor Android", () => {
  const config = JSON.parse(
    fs.readFileSync(path.join(websiteDir, "capacitor.config.json"), "utf8")
  );
  assert.equal(config.appName, "UniAssist");
  assert.equal(config.appId, "com.uniassist.app");
  assert.equal(config.webDir, "dist");

  const androidManifest = fs.readFileSync(
    path.join(websiteDir, "android", "app", "src", "main", "AndroidManifest.xml"),
    "utf8"
  );
  assert.match(androidManifest, /android\.permission\.INTERNET/);

  const appBuild = fs.readFileSync(
    path.join(websiteDir, "android", "app", "build.gradle"),
    "utf8"
  );
  assert.match(appBuild, /namespace\s*=\s*"com\.uniassist\.app"/);
  assert.match(appBuild, /applicationId\s*"com\.uniassist\.app"/);
});
