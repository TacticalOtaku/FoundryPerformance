// Latin and Cyrillic subsets only: launcher works offline without extra script packs
import "./styles/fonts.css";
import "./styles/tactile/tokens.css";
import "./styles/base.css";
import { mount } from "svelte";
import App from "./App.svelte";

const target = document.getElementById("app")!;
// Clear the inline HTML boot splash so Svelte mounts at y=0 instead of below it
target.replaceChildren();
const app = mount(App, { target });

export default app;
