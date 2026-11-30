
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";

import App from "./App.jsx";

const isDevelopment = import.meta.env.DEV;

const params = new URLSearchParams(window.location.search);

async function loadPage() {
  if (!isDevelopment) {
    return App;
  }

  if (params.get("ordertest") === "1") {
    return (await import("./components/OrderFunctionTest.jsx")).default;
  }

  if (params.get("admin") === "1") {
    return (await import("./components/AdminDashboard.jsx")).default;
  }

  if (params.get("login") === "1") {
    return (await import("./components/AdminLogin.jsx")).default;
  }

  if (params.get("rlstest") === "1") {
    return (await import("./components/RlsTest.jsx")).default;
  }

  if (params.get("setup") === "1") {
    return (await import("./components/AuthSetup.jsx")).default;
  }

  return App;
}

loadPage().then((Page) => {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <Page />
    </React.StrictMode>
  );
});
