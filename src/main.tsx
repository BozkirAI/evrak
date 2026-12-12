import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "./index.css";

import { render } from "preact";
import { App } from "./App";
import { registerServiceWorker } from "./lib/pwa";

registerServiceWorker();

const root = document.getElementById("root");
if (root) {
  render(<App />, root);
}
