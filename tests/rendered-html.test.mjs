import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Zauberstart learning guide", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Zauberstart/);
  assert.match(html, /Magic lernen/);
  assert.match(html, /Spieltisch/);
  assert.match(html, /Ein Zug in/);
  assert.match(html, /Kartenw/);
  assert.match(html, /Druckbare Magic-Lernhilfe/);
});

test("does not render removed or starter-only content", async () => {
  const response = await render();
  const html = await response.text();

  assert.doesNotMatch(html, /Wo liegt welche Karte/);
  assert.doesNotMatch(html, /Your site is taking shape/);
  assert.doesNotMatch(html, /codex-preview/);
  assert.doesNotMatch(html, /react-loading-skeleton/);
});

// Regelgrundlage: Magic Comprehensive Rules vom 06.11.2026 (Nummern in Klammern).
test("states the checked Magic rules", async () => {
  const html = (await (await render()).text()).replaceAll("<!-- -->", "");

  // "Kann nicht" schlägt "darf" (101.2), nicht "die genauere Regel".
  assert.match(html, /gilt „kann nicht“/);
  assert.doesNotMatch(html, /genauere Regel gewinnt/);
  // Wer beginnt, steht vor dem Ziehen der Starthand fest (103.1, 103.5).
  assert.match(html, /Bestimmt zuerst, wer beginnt\./);
  // Reihenfolge beim Wirken: Stapel, Ziele, Kosten (601.2a, c, h); Zeitpunkt (304.1, 307.1).
  assert.match(html, /auf den Stapel, wähle nötige Ziele und bezahle/);
  assert.match(html, /nur in deiner Hauptphase bei leerem Stapel/);
  // Ein Land je Zug (305.2), nicht je Tag.
  assert.match(html, /in diesem Zug noch kein Land gespielt/);
  assert.doesNotMatch(html, /du heute noch/);
  // Nach dem Kampfschaden folgt das Ende des Kampfes (511).
  assert.match(html, /Danach endet der Kampf\./);
  // Mindestens zehn Giftmarken (104.3d); Abwehr neutralisiert Zauberspruch oder Fähigkeit (702.21).
  assert.match(html, /mindestens 10 Giftmarken/);
  assert.match(html, /sein Zauberspruch oder seine Fähigkeit neutralisiert/);
  // Schreibweise wie auf deutschen Karten, kein rohes Symbolkürzel.
  assert.match(html, />Fluchsicher</);
  assert.doesNotMatch(html, /\{T\}/);
});

test("lists every keyword on screen and in print with its English name", async () => {
  const html = await (await render()).text();
  const names = [
    "Flying", "Reach", "Trample", "First strike", "Double strike", "Deathtouch",
    "Lifelink", "Vigilance", "Haste", "Defender", "Indestructible", "Hexproof",
    "Ward", "Menace", "Flash", "Prowess",
  ];
  for (const name of names) {
    assert.match(html, new RegExp(`<i lang="en">${name}</i>`), name);
    assert.match(html, new RegExp(`<small lang="en">${name}</small>`), name);
  }
});

test("exposes the turn steps as keyboard operable tabs", async () => {
  const html = await (await render()).text();
  assert.equal(html.match(/role="tab"/g)?.length, 10);
  assert.equal(html.match(/role="tab"[^>]*tabindex="0"/gi)?.length, 1);
  assert.match(html, /role="tabpanel"[^>]*id="schritt-text"/);
  assert.match(html, /href="#zaehler"/);
});

test("marks the guide as unofficial and links the current rules", async () => {
  const html = await (await render()).text();
  assert.match(html, /Inoffizielle, kostenlose Lernhilfe/);
  assert.match(html, /href="https:\/\/magic\.wizards\.com\/en\/rules"/);
  assert.match(html, /rel="icon"[^>]*favicon\.svg/);
});
