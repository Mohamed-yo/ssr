import { createApp } from "./main.js";
import { renderToString } from "vue/server-renderer";

export async function render() {
  const { app } = createApp();
  return await renderToString(app);
}
