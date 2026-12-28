/**
 * Takes a screenshot of a screen with the Chrome already on this computer. No library needed.
 *
 *   pnpm screenshot '{"url":"http://localhost:3000/staff","out":"tmp/staff.png"}'
 *
 * Optional: "width" and "height" (412 by 839), "wait" in milliseconds (2000), and "steps" to get
 * somewhere first. See docs/guides/check-a-screen-in-a-browser.md.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const {
  url,
  out,
  width = 412,
  height = 839,
  wait = 2000,
  steps = [],
} = JSON.parse(process.argv[2] ?? "{}");
const chrome = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((path) => path && existsSync(path));
if (!url || !out || !chrome) {
  throw new Error("Needs a url, an out file, and Chrome (or CHROME_PATH set to it).");
}

const browser = spawn(chrome, [
  "--headless=new",
  "--no-first-run",
  "--remote-debugging-port=0",
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "hain-shot-"))}`,
  ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []),
  "about:blank",
]);
const port = await new Promise((resolve) => {
  browser.stderr.on("data", (text) => {
    const found = String(text).match(/127\.0\.0\.1:(\d+)/)?.[1];
    if (found) resolve(found);
  });
});
const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const socket = new WebSocket(pages.find(({ type }) => type === "page").webSocketDebuggerUrl);
await new Promise((resolve) => socket.addEventListener("open", resolve));

const waiting = new Map();
socket.addEventListener("message", ({ data }) => {
  const { id, result } = JSON.parse(data);
  waiting.get(id)?.(result);
});
function send(method, params) {
  const id = waiting.size + 1;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve) => waiting.set(id, resolve));
}

/** Runs in the page. Fields are found by their label, and buttons and links by their text. */
function act({ fill, click }) {
  const find = (selector, text) =>
    [...document.querySelectorAll(selector)].find((element) => element.textContent.trim() === text);
  for (const [label, value] of Object.entries(fill ?? {})) {
    const input = find("label", label)?.control;
    if (!input) return `No field "${label}"`;
    // React only notices a change made through the browser's own setter.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (click) {
    const target = find("button, a, label", click) ?? document.querySelector(click);
    if (!target) return `Nothing to click: "${click}"`;
    target.click();
  }
}

try {
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 2,
    mobile: width < 700,
  });
  await send("Page.navigate", { url });
  await sleep(wait);
  for (const step of steps) {
    const { result } = await send("Runtime.evaluate", {
      expression: `(${act})(${JSON.stringify(step)})`,
      returnByValue: true,
    });
    if (result.value) throw new Error(result.value);
    await sleep(step.wait ?? wait);
  }
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(data, "base64"));
  console.log(`Saved ${out}`);
} finally {
  socket.close();
  browser.kill();
}
