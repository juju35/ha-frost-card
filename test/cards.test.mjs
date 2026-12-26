import assert from "node:assert/strict";
import { test } from "node:test";
import { HOUR, makeHass, st } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const NOW = new Date(2026, 11, 20, 15, 30).getTime();
const fr = load({ now: NOW });
const { cards } = fr;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = () => new Promise((r) => setTimeout(r, 0));
const GARDEN = { weather: "weather.home", temperature: "sensor.outdoor_temperature", covered: "input_boolean.plants_covered", remind_action: "script.frost_reminder" };

// A card whose shadow root answers every selector with nodes recording their click listeners; the forecasts received
// before the test reads it.
const make = async (tag, config, hass = makeHass({ now: NOW })) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  for (let i = 0; i < 4; i++) await settle();
  return card;
};

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["frost-card", "frost-mini-card"]) {
    assert.ok(fr.customElements.get(tag), tag);
    assert.ok(fr.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(fr.window.customCards.map((c) => c.type)), ["frost-card", "frost-mini-card"]);
});

test("levels, the ground under a clear and calm sky, the dew point, wind units", () => {
  assert.equal(fr.frLevel(5, 0), "none");
  assert.equal(fr.frLevel(1.5, 0), "risk");
  assert.equal(fr.frLevel(0, 0), "frost");
  assert.equal(fr.frLevel(-3, 0), "hard");
  assert.equal(fr.frLevel(null, 0), null);
  assert.equal(fr.frGround(2, 0, 0), -1, "clear and calm: 3 °C colder");
  assert.equal(fr.frGround(2, 100, 0), 2, "overcast: as cold as the air");
  assert.equal(fr.frGround(2, 0, 20), 2, "windy: as cold as the air");
  assert.ok(Math.abs(fr.frDew(10, 100) - 10) < 0.01);
  assert.ok(fr.frDew(5, 70) < 0.5 && fr.frDew(5, 70) > -0.5);
  assert.equal(fr.frKmh(10, "m/s"), 36);
  assert.ok(Math.abs(fr.frKmh(10, "mph") - 16.09) < 0.01);
  assert.equal(fr.frKmh(10, "km/h"), 10);
});

test("tonight's window: 18:00 to 09:00, the night ending before 09:00, in Home Assistant's zone", () => {
  const w = fr.frWindow(NOW);
  assert.equal(w.start, new Date(2026, 11, 20, 18).getTime());
  assert.equal(w.end, new Date(2026, 11, 21, 9).getTime());
  const early = new Date(2026, 11, 21, 3).getTime();
  const e = fr.frWindow(early);
  assert.equal(e.start, early);
  assert.equal(e.end, new Date(2026, 11, 21, 9).getTime());
  assert.equal(e.evening, new Date(2026, 11, 20).getTime());
  const nz = fr.frWindow(Date.UTC(2026, 11, 20, 12), "Pacific/Auckland");
  assert.equal(nz.start, Date.UTC(2026, 11, 20, 12), "01:00 in Auckland: the night is ending");
  assert.equal(nz.end, fr.rcWall(2026, 11, 21, 9, 0, "Pacific/Auckland"));
});

test("tonight from the hourly forecast: the lows, when the ground freezes and thaws, the night's figures", () => {
  const h = makeHass({ now: NOW });
  const t = fr.frTonight(h.fc.hourly, { now: NOW, thr: 0, unit: "°C", windUnit: "km/h" });
  assert.equal(t.level, "frost");
  assert.ok(t.air.air <= -0.9 && t.air.air > -1.1, String(t.air.air));
  assert.ok(t.ground.ground < t.air.air, "the ground colder than the air");
  assert.ok(t.from > t.start && t.to > t.from && t.to <= t.end);
  assert.equal(t.wind, 4);
  assert.equal(t.clouds, 5);
  assert.ok(t.dew != null && t.dew < t.air.air);
  assert.ok(t.pts.every((p) => p.t >= t.start - HOUR && p.t <= t.end));
  // °F: read in °C.
  const f = makeHass({ now: NOW, unit: "°F" });
  const tf = fr.frTonight(f.fc.hourly, { now: NOW, thr: 0, unit: "°F", windUnit: "km/h" });
  assert.ok(Math.abs(tf.air.air - t.air.air) < 0.2);
  // A mild night.
  const mild = fr.frTonight(makeHass({ now: NOW, forecast: { min: 7, max: 12, clouds: 85, wind: 14 } }).fc.hourly, { now: NOW, thr: 0, unit: "°C", windUnit: "km/h" });
  assert.equal(mild.level, "none");
  assert.equal(mild.from, null);
});

test("the next nights: tonight's from the hourly forecast, then the daily lows of the mornings after", () => {
  const h = makeHass({ now: NOW });
  const tonight = fr.frTonight(h.fc.hourly, { now: NOW, thr: 0, unit: "°C", windUnit: "km/h" });
  const n = fr.frNights(h.fc.daily, { now: NOW, thr: 0, unit: "°C", tonight });
  assert.equal(n.length, 5);
  assert.equal(n[0].level, "frost");
  assert.deepEqual(json(n.slice(1).map((x) => [x.min, x.level])), [[0, "frost"], [3, "none"], [-4, "hard"], [1, "risk"]]);
  assert.equal(n[1].evening, new Date(2026, 11, 21).getTime());
  const daily = fr.frNights(h.fc.daily, { now: NOW, thr: 0, unit: "°C", tonight: null });
  assert.equal(daily[0].min, -1, "without the hourly forecast, tonight is the next morning's low");
});

test("discovery: the first weather entity with an hourly forecast, an outdoor sensor by name; the picker's config", () => {
  const h = makeHass({ now: NOW });
  h.states["weather.daily_only"] = st("weather.daily_only", "sunny", { supported_features: 1 });
  const found = fr.frDiscover(h, {});
  assert.equal(found.weather, "weather.home");
  assert.equal(found.temperature, "sensor.outdoor_temperature");
  assert.equal(found.covered, null, "the helpers only from the config");
  assert.equal(fr.frDiscover(h, { weather: "weather.daily_only" }).weather, "weather.daily_only");
  assert.deepEqual(json(cards["frost-card"].getStubConfig(h)), { weather: "weather.home" });
});

test("full card: protect tonight, the advice, the curve, the figures, the next nights, followed live", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("frost-card", GARDEN, hass);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-protect">/);
  assert.match(html, /class="bpt">Protect tonight</);
  assert.match(html, /-1 °C tonight/);
  assert.match(html, /class="adv"/);
  assert.match(html, /Cover the seedlings and the blossoming trees/);
  assert.match(html, /Before \d\d:\d\d · frost from \d\d:\d\d to \d\d:\d\d on the ground/);
  assert.match(html, /class="cv"/);
  assert.match(html, /Frost lasts/);
  assert.match(html, /4 km\/h/);
  assert.match(html, /5 %/);
  assert.equal((html.match(/class="nt /g) || []).length, 5);
  assert.match(html, /class="nt l-frost now"/);
  assert.match(html, /data-cover="input_boolean.plants_covered"/);
  assert.match(html, /Remind me at \d\d:\d\d/);
  assert.match(html, /class="spark"/);
  assert.match(html, /class="banner rime"/);
  assert.deepEqual(json(hass.subs.map((s) => s.msg)), [
    { type: "weather/subscribe_forecast", forecast_type: "hourly", entity_id: "weather.home" },
    { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: "weather.home" },
  ]);
  assert.equal(hass.ws.length, 0, "no fetch while followed live");
  // A new forecast redraws the card.
  hass.fc.hourly = makeHass({ now: NOW, forecast: { min: 7, max: 12, clouds: 85, wind: 14 } }).fc.hourly;
  hass.subs[0].cb({ forecast: hass.fc.hourly });
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="adv"/);
  // Left: unsubscribed.
  card.disconnectedCallback();
  for (let i = 0; i < 2; i++) await settle();
  assert.ok(hass.subs.every((s) => s.off));
});

test("states: covered, hard frost, frost risk, no frost, unavailable, no weather entity, waiting", async () => {
  const covered = await make("frost-card", GARDEN, makeHass({ now: NOW, covered: "on" }));
  assert.match(covered.shadowRoot.innerHTML, /<ha-card class="lvl-covered/);
  assert.doesNotMatch(covered.shadowRoot.innerHTML, /class="adv"/, "covered: no advice");
  assert.match(covered.shadowRoot.innerHTML, /class="btn on"/);
  assert.match(covered.shadowRoot.innerHTML, /<path d="M64 72 Q106 38 148 72 Z"/, "the fleece over the bed");
  const hard = await make("frost-card", GARDEN, makeHass({ now: NOW, forecast: { max: 2, min: -6, outside: "1" } }));
  assert.match(hard.shadowRoot.innerHTML, /<ha-card class="lvl-hard/);
  assert.match(hard.shadowRoot.innerHTML, /Hard frost: cover everything/);
  const risk = await make("frost-card", GARDEN, makeHass({ now: NOW, forecast: { max: 8, min: 2.4, clouds: 70, wind: 9 } }));
  assert.match(risk.shadowRoot.innerHTML, /<ha-card class="lvl-risk/);
  assert.doesNotMatch(risk.shadowRoot.innerHTML, /class="adv"/);
  const clear = await make("frost-card", GARDEN, makeHass({ now: NOW, forecast: { max: 12, min: 7, clouds: 85, wind: 14 }, lows: [7, 6, 9, 7, 8, 8] }));
  assert.match(clear.shadowRoot.innerHTML, /<ha-card class="lvl-clear/);
  assert.doesNotMatch(clear.shadowRoot.innerHTML, /data-cover=|data-remind=|class="spark"/, "no buttons and no hoarfrost on a mild night");
  const h = makeHass({ now: NOW });
  h.states["weather.home"] = st("weather.home", "unavailable");
  const off = await make("frost-card", GARDEN, h);
  assert.match(off.shadowRoot.innerHTML, /<ha-card class="lvl-offline/);
  const none = await make("frost-card", {}, makeHass({ now: NOW, states: {} }));
  assert.match(none.shadowRoot.innerHTML, /No weather entity found/);
  const w = makeHass({ now: NOW });
  w.connection.subscribeMessage = () => new Promise(() => {});
  const waiting = await make("frost-card", GARDEN, w);
  assert.match(waiting.shadowRoot.innerHTML, /Waiting for the forecast/);
});

test("plants covered: only when the helper was turned on this evening, not yesterday's", async () => {
  const old = await make("frost-card", GARDEN, makeHass({ now: NOW, covered: "yesterday" }));
  assert.doesNotMatch(old.shadowRoot.innerHTML, /<ha-card class="lvl-covered/);
  assert.match(old.shadowRoot.innerHTML, /class="adv"/, "the advice again");
});

test("live forecasts refused: fetched with weather.get_forecasts instead", async () => {
  const hass = makeHass({ now: NOW });
  hass.connection.subscribeMessage = () => Promise.reject(new Error("not supported"));
  const card = await make("frost-card", GARDEN, hass);
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(hass.ws.some((m) => m.service === "get_forecasts"), "fetched");
  assert.doesNotMatch(card.shadowRoot.innerHTML, /Waiting for the forecast/);
});

test("°F: shown in the weather's unit, the threshold in it too (32 °F by default)", async () => {
  const card = await make("frost-card", GARDEN, makeHass({ now: NOW, unit: "°F", outside: "42" }));
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-protect/);
  assert.match(html, /30 °F tonight/);
  assert.match(html, /32 °F/);
  const warm = await make("frost-card", { ...GARDEN, threshold: 20 }, makeHass({ now: NOW, unit: "°F", outside: "42" }));
  assert.doesNotMatch(warm.shadowRoot.innerHTML, /<ha-card class="lvl-protect/, "a 20 °F threshold: -1 °C (30 °F) is not frost");
});

test("without a live connection: weather.get_forecasts, fetched again every 30 minutes", async () => {
  const hass = makeHass({ now: NOW, live: false });
  const card = await make("frost-card", GARDEN, hass);
  assert.match(card.shadowRoot.innerHTML, /<ha-card class="lvl-protect/);
  assert.deepEqual(json(hass.ws.map((m) => m.service_data.type)), ["hourly", "daily"]);
  assert.deepEqual(json(hass.ws[0].target), { entity_id: "weather.home" });
  card.connectedCallback();
  fr.window.tick();
  for (let i = 0; i < 4; i++) await settle();
  assert.equal(hass.ws.length, 4);
  card.disconnectedCallback();
});

test("the buttons: plants covered toggles the helper, remind me runs the script with the time", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("frost-card", GARDEN, hass);
  const buttons = {
    "[data-cover]": [{ dataset: { cover: "input_boolean.plants_covered" }, addEventListener(_t, fn) { this.fn = fn; } }],
    "[data-remind]": [{ dataset: { remind: "script.frost_reminder", at: "20:30" }, addEventListener(_t, fn) { this.fn = fn; } }],
  };
  card.shadowRoot.querySelectorAll = (s) => buttons[s] || [];
  card._bindAfter(card.shadowRoot);
  buttons["[data-cover]"][0].fn();
  assert.deepEqual(json(hass.calls.at(-1)), ["homeassistant", "toggle", { entity_id: "input_boolean.plants_covered" }]);
  buttons["[data-remind]"][0].fn();
  assert.deepEqual(json(hass.calls.at(-1)), ["script", "turn_on", { entity_id: "script.frost_reminder", variables: { at: "20:30" } }]);
  card._remind("input_button.remind", "");
  assert.deepEqual(json(hass.calls.at(-1)), ["input_button", "press", { entity_id: "input_button.remind" }]);
  card._remind("automation.remind", "");
  assert.deepEqual(json(hass.calls.at(-1)), ["automation", "trigger", { entity_id: "automation.remind" }]);
});

test("hours in Home Assistant's time zone", async () => {
  const hass = makeHass({ now: NOW });
  hass.config = { time_zone: "Pacific/Auckland" };
  const card = await make("frost-card", GARDEN, hass);
  const want = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Pacific/Auckland" }).format(new Date(NOW));
  assert.equal(card._time(NOW), want);
  hass.locale = { language: "en", time_format: "24", time_zone: "local" };
  card.hass = hass;
  assert.equal(card._time(NOW), new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(NOW)));
});

test("escaped: a title and a weather name with markup stay text", async () => {
  const card = await make("frost-card", { ...GARDEN, title: '<b id="xss">x</b>' });
  assert.doesNotMatch(card.shadowRoot.innerHTML, /<b id="xss">/);
  assert.match(card.shadowRoot.innerHTML, /&lt;b id=&quot;xss&quot;&gt;/);
});

test("mini card: the banner alone, its chips, and the zoom to the full card", async () => {
  const card = await make("frost-mini-card", GARDEN);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-protect bn">/);
  assert.match(html, /-1 °C tonight/);
  assert.match(html, /Frost \d\d:\d\d–\d\d:\d\d/);
  assert.match(html, /Now 6 °C/);
  assert.doesNotMatch(html, /class="cv"/);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="cv"/);
});

test("mini card: illustration false is the plain compact card", async () => {
  const card = await make("frost-mini-card", { ...GARDEN, illustration: false });
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /class="banner/);
  assert.match(html, /<div class="mini">/);
  assert.match(html, /<div class="title">Frost<\/div>/);
});

test("the dark theme: night scene, dimmed", async () => {
  const card = await make("frost-card", GARDEN, makeHass({ now: NOW, themes: { darkMode: true } }));
  assert.match(card.shadowRoot.innerHTML, /<ha-card class="lvl-protect dk">/);
  assert.match(card.shadowRoot.innerHTML, /class="banner night rime"/);
  const day = await make("frost-card", { ...GARDEN, illustration_theme: "day" }, makeHass({ now: NOW, themes: { darkMode: true } }));
  assert.doesNotMatch(day.shadowRoot.innerHTML, /class="banner night/);
});

test("translations: every language has every English key, with the same placeholders", () => {
  const en = fr.FR_I18N.en;
  for (const [lang, table] of Object.entries(fr.FR_I18N)) {
    assert.deepEqual(Object.keys(en).filter((k) => !(k in table)), [], lang);
    for (const k of Object.keys(en)) assert.deepEqual((table[k].match(/\{\w+\}/g) || []).sort(), (en[k].match(/\{\w+\}/g) || []).sort(), `${lang}.${k}`);
  }
  assert.equal(Object.keys(fr.FR_I18N).length, 22);
});

test("charter: no filled button, boxes with a 10 px radius", async () => {
  const card = await make("frost-card", GARDEN);
  const css = card.shadowRoot.innerHTML;
  const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  assert.match(rule(".btn"), /background: transparent/);
  assert.match(rule(".btn"), /border: 1px solid/);
  for (const s of [".sx", ".nt", ".box", ".adv"]) assert.match(rule(s), /border-radius: 10px/, s);
});

test("the editor writes only what differs from the defaults", () => {
  const ed = new (fr.customElements.get("frost-card-editor"))();
  ed.setConfig({ type: "custom:frost-card" });
  ed.hass = makeHass({ now: NOW });
  const form = ed.children[0];
  const names = form.schema.flatMap((s) => (s.schema ? s.schema.map((x) => x.name) : [s.name]));
  for (const n of ["weather", "temperature", "threshold", "covered", "remind_action", "show_nights", "animations", "illustration_theme", "language"]) assert.ok(names.includes(n), n);
  let out;
  ed.dispatchEvent = (e) => (out = e.detail.config);
  form.listeners["value-changed"]({ detail: { value: { type: "custom:frost-card", show_nights: true, weather: "weather.home", title: "" } } });
  assert.deepEqual(json(out), { type: "custom:frost-card", weather: "weather.home" });
  const mini = new (fr.customElements.get("frost-mini-card-editor"))();
  mini.setConfig({ type: "custom:frost-mini-card" });
  mini.hass = makeHass({ now: NOW });
  const mnames = mini.children[0].schema.flatMap((s) => (s.schema ? s.schema.map((x) => x.name) : [s.name]));
  for (const n of ["show_nights", "threshold", "zoom"]) assert.ok(mnames.includes(n), n);
});
