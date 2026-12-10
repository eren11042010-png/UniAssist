import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { Capacitor } from "@capacitor/core";
import { App as CapacitorApp } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";
import { Keyboard } from "@capacitor/keyboard";
import App from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);

if (Capacitor.isNativePlatform()) {
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  StatusBar.setBackgroundColor({ color: "#050914" }).catch(() => {});

  let backButtonHandle = null;
  backButtonHandle = CapacitorApp.addListener("backButton", () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      CapacitorApp.exitApp();
    }
  });

  const keyboardShow = Keyboard.addListener("keyboardWillShow", () => {
    document.documentElement.classList.add("keyboard-open");
  });
  const keyboardHide = Keyboard.addListener("keyboardWillHide", () => {
    document.documentElement.classList.remove("keyboard-open");
  });

  window.addEventListener("beforeunload", () => {
    backButtonHandle?.remove();
    keyboardShow?.remove();
    keyboardHide?.remove();
  });
}

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // PWA shell registration is optional; the app remains usable.
    });
  });
}
