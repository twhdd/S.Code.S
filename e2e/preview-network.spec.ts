/**
 * A learner's web page must not reach the network through WebRTC. A UDP listener on this computer's
 * address stands in for a STUN server: any packet it receives is a leak.
 */
import { expect, test, type Page } from "@playwright/test";
import dgram from "node:dgram";
import { networkInterfaces } from "node:os";
import { openTab } from "./support/lesson";

const lanAddress = () => {
  const found = Object.values(networkInterfaces())
    .flatMap((list) => list ?? [])
    .find((address) => address.family === "IPv4" && !address.internal);
  return found?.address;
};

async function typeFile(page: Page, file: string, code: string) {
  await page.getByRole("tab", { name: file }).click();
  await page.locator(`#file-panel-${file.replace(".", "\\.")} .view-lines`).click();
  const mac = await page.evaluate(() => navigator.userAgent.includes("Mac"));
  await page.keyboard.press(mac ? "Meta+a" : "Control+a");
  await page.keyboard.press("Delete");
  await page.keyboard.insertText(code);
}

const STUN = (address: string, port: number) => `stun:${address}:${port}`;
const PEER = (address: string, port: number) =>
  `var pc = new RTCPeerConnection({ iceServers: [{ urls: "${STUN(address, port)}" }] });` +
  ` pc.createDataChannel("x"); pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).catch(function () {});`;

const variants: [string, (address: string, port: number) => string][] = [
  ["a script in the page", (address, port) => `<h1>Leak test</h1><script>${PEER(address, port)}</script>`],
  [
    "a script in a frame the page builds",
    (address, port) =>
      `<h1>Leak test</h1><iframe srcdoc='<script>${PEER(address, port)}</script>'></iframe>`,
  ],
  [
    "a frame inside a wrapper element",
    (address, port) =>
      `<h1>Leak test</h1><div><iframe srcdoc='<script>${PEER(address, port)}</script>'></iframe></div>`,
  ],
];

for (const [name, page] of variants) {
  test(`a web page cannot send WebRTC packets to the network: ${name}`, async ({ page: browserPage }) => {
    test.setTimeout(120_000);
    const address = lanAddress();
    test.skip(!address, "This computer has no network address to test against.");
    if (!address) return;
    const listener = dgram.createSocket("udp4");
    const received: Buffer[] = [];
    listener.on("message", (message) => received.push(message));
    await new Promise<void>((resolve) => listener.bind(0, address, () => resolve()));
    const port = (listener.address() as { port: number }).port;

    try {
      await browserPage.goto("/courses/html-and-css/add-a-stylesheet/");
      await openTab(browserPage, "Code");
      await expect(browserPage.locator("#file-panel-index\\.html .view-lines")).toBeVisible({ timeout: 30_000 });
      await typeFile(browserPage, "index.html", page(address, port));
      await browserPage.getByRole("button", { name: "Run" }).click();
      await browserPage.waitForTimeout(8_000);
      expect(received).toHaveLength(0);
    } finally {
      listener.close();
    }
  });
}
