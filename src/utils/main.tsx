import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { } from "./redux/hooks";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { Toaster } from "./components/Toast";
import { store } from "./redux/store";
import "./index.css";
import "./assets/styles/ui-redesign.css";
import "./assets/styles/view-redesign.css";
import "./assets/styles/mobile.css"; /* phone layout – loaded last so it overrides the desktop rules */

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
