/**
 * frost-card / frost-mini-card: tonight's frost in the garden, illustrated. Whether to cover the plants and until when,
 * tonight hour by hour (the air and the ground, estimated), how long the frost lasts, the wind, the clouds and the dew
 * point, and the next nights.
 * https://github.com/juju35/ha-frost-card
 */

// Without a live connection, the forecasts are fetched again every 30 min.
const FR_REFRESH = 30 * 60 * 1000;
// One loop of the hoarfrost's sparkle (s).
const FR_LOOP = 3;
// The thermometer of the scene: −10 °C at the bulb, 30 °C at the top.
const FR_SCALE = [-10, 30];

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 230 × 80, drawn to the banner's right edge. A young apple tree in blossom at the
// left, a raised bed with its seedlings in the middle (under a fleece tunnel on hoops once the plants are covered), a
// glass cloche over a seedling, a garden thermometer on its stake (its column at the temperature outside) and a puddle
// at the right. On a frosty night the grass is white with hoarfrost, the puddle iced over and frost crystals sparkle
// (animated). By night (the dark theme) the scene is dimmed under the moon and the stars.
const frCrystal = (x, y, r) =>
  `<g stroke="#fff" stroke-width=".45" stroke-linecap="round">${[0, 1, 2, 3, 4, 5]
    .map((k) => `<path d="M${x} ${y} L${(x + r * Math.cos((k * Math.PI) / 3)).toFixed(2)} ${(y + r * Math.sin((k * Math.PI) / 3)).toFixed(2)}"/>`)
    .join("")}</g>`;
const FR_BLOSSOM = [
  [8, 40], [12, 44], [5, 54], [10, 56], [40, 38], [35, 44], [42, 54], [37, 56],
  [22, 32], [25, 38], [18, 46], [29, 48], [15, 51], [32, 52], [26, 44], [19, 38],
];
const FR_SPARKLES = [
  [50, 77, 1.4], [88, 78.6, 1.1], [125, 77.8, 1.3], [176, 78.5, 1.2], [198, 77, 1], [12, 76, 1.2], [44, 64, 1.1], [6, 34, 1], [156, 56, 1],
];
const frScene = ({ night, rime, covered, temp, animate, uid }) => {
  const g = (id, a, b, o1 = 1, o2 = 1) =>
    `<linearGradient id="fr${uid}${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}" stop-opacity="${o1}"/><stop offset="1" stop-color="${b}" stop-opacity="${o2}"/></linearGradient>`;
  const grass = Array.from({ length: 25 }, (_, i) => 4 + i * 9)
    .map(
      (x) =>
        `<path d="M${x} 80 l-1.6 -4.5 M${x} 80 l.2 -5.6 M${x} 80 l2 -4.4" stroke="${rime ? "#9fc0a8" : "#5f9a3a"}" stroke-width="1" stroke-linecap="round"/>${
          rime ? `<path d="M${x - 1.6} 75.5 l.4 .3 M${x + 0.2} 74.4 l.1 .4 M${x + 2} 75.6 l-.3 .3" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>` : ""
        }`,
    )
    .join("");
  const tree = `<g transform="translate(14 0)"><path d="M22 80 C22 70 21 62 23 54" stroke="#6e5137" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M23 58 C16 52 12 48 8 40 M23 56 C30 50 35 46 40 38 M22 62 C14 60 9 58 5 54 M23 54 C22 46 24 40 22 32 M24 60 C31 59 36 57 42 54" stroke="#6e5137" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    ${FR_BLOSSOM.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="#fbe7ee"/><circle cx="${x}" cy="${y}" r=".8" fill="#f3c2cf"/>`).join("")}
    ${[[9, 47], [38, 46], [14, 57], [30, 41], [24, 51]].map(([x, y]) => `<path d="M${x} ${y} q2 -1 3 1 q-2 1 -3 -1Z" fill="#8bb879"/>`).join("")}</g>`;
  const seedlings = [80, 94, 108, 122, 134].map((x) => `<path d="M${x} 72 q2 -6 4 0" stroke="#6aa63f" stroke-width="1.6" fill="none" opacity="${covered ? 0.45 : 1}"/>`).join("");
  const fleece = covered
    ? `<path d="M64 72 Q106 38 148 72 Z" fill="url(#fr${uid}f)" stroke="#dbe8f0" stroke-width=".8"/>
       ${[68, 82, 96, 110, 124, 138].map((x) => `<path d="M${x} 72 Q${x + 6} ${(58 - Math.abs(106 - x) * 0.12).toFixed(1)} ${x + 12} 72" stroke="#c9dbe6" stroke-width=".7" fill="none" opacity=".9"/>`).join("")}
       <path d="M72 64 Q106 46 140 64" stroke="#fff" stroke-width="1.6" fill="none" opacity=".9"/>
       <path d="M64 72 L60 80 M148 72 L152 80" stroke="#8a95a3" stroke-width="1"/><circle cx="60" cy="80" r=".9" fill="#8a95a3"/><circle cx="152" cy="80" r=".9" fill="#8a95a3"/>`
    : "";
  const bed = `<rect x="62" y="72" width="88" height="8" rx="1" fill="url(#fr${uid}p)"/><path d="M62 76 H150" stroke="#694b30" stroke-width=".6"/>
    <rect x="60.5" y="71" width="3" height="9" fill="#6e5137"/><rect x="148.5" y="71" width="3" height="9" fill="#6e5137"/>${seedlings}${fleece}`;
  const cloche = `<path d="M160 80 V71 Q160 63 167 63 Q174 63 174 71 V80 Z" fill="#e6f3fa" opacity=".55" stroke="#cfe3ee" stroke-width=".8"/><circle cx="167" cy="62" r="1.6" fill="#cfe3ee"/>
    <path d="M167 80 V75 M167 77 q-3 -2 -4 -5 q3 1 4 4 M167 76 q3 -2 4 -5 q-3 1 -4 4" stroke="#5f9a3a" stroke-width="1" fill="#6aa63f"/><path d="M162 72 L164 67" stroke="#fff" stroke-width="1.2" opacity=".8"/>`;
  // The column: from the bulb (−10 °C) to the top (30 °C); blue at or under 0 °C, red above.
  const t = temp == null ? 4 : Math.min(FR_SCALE[1], Math.max(FR_SCALE[0], temp));
  const top = 66 - ((t - FR_SCALE[0]) / (FR_SCALE[1] - FR_SCALE[0])) * 21;
  const col = t <= 0 ? "#2f86c9" : "#d6463e";
  const zero = 66 - (-FR_SCALE[0] / (FR_SCALE[1] - FR_SCALE[0])) * 21;
  const thermo = `<path d="M187 80 V44" stroke="#7a5a3c" stroke-width="2"/><rect x="181" y="42" width="12" height="30" rx="2" fill="#f7f7f5" stroke="#b9c2cc" stroke-width=".7"/>
    ${Array.from({ length: 10 }, (_, k) => `<path d="M${k % 2 ? 184.5 : 185.5} ${(45 + k * 2.4).toFixed(1)} H188" stroke="#8a95a3" stroke-width=".45"/>`).join("")}
    <rect x="189" y="45" width="1.6" height="21" rx=".8" fill="#e8ecf0"/><rect class="col" x="189" y="${top.toFixed(1)}" width="1.6" height="${(66 - top).toFixed(1)}" fill="${col}"/><circle cx="189.8" cy="67.8" r="2" fill="${col}"/>
    <path d="M182 ${zero.toFixed(1)} H193" stroke="#2f86c9" stroke-width=".5" stroke-dasharray="1 .8"/>`;
  const puddle = rime
    ? `<ellipse cx="210" cy="81.5" rx="13" ry="2.4" fill="url(#fr${uid}i)"/><path d="M201 81 l4 .8 l3 -1 M209 82 l5 -.6 l3 .9" stroke="#fff" stroke-width=".5" fill="none"/>${frCrystal(206, 79.6, 1.2)}${frCrystal(215, 80.4, 1)}`
    : `<ellipse cx="210" cy="81.5" rx="13" ry="2.4" fill="#7fb0d6" opacity=".8"/><path d="M203 81 h6 M211 82 h5" stroke="#fff" stroke-width=".5" opacity=".7"/>`;
  const defs = `<defs>${g("f", "#ffffff", "#e9f2f8", 0.92, 0.78)}${g("p", "#9b7650", "#7a5a3c")}${g("i", "#e8f4fb", "#bcd9ea")}</defs>`;
  const base = `${defs}${rime ? '<rect x="-150" y="78.6" width="380" height="2.2" fill="#eef5f8" opacity=".85"/>' : ""}${grass}${tree}${bed}${cloche}${thermo}${puddle}`;
  const sky = night
    ? `<circle cx="96" cy="12" r="6" fill="#eef1f6"/><circle cx="99" cy="10" r="5.4" fill="#13203a"/><circle cx="60" cy="8" r=".8" fill="#c9d3e6"/><circle cx="140" cy="18" r=".7" fill="#c9d3e6"/><circle cx="210" cy="10" r=".8" fill="#c9d3e6"/><circle cx="170" cy="6" r=".6" fill="#c9d3e6"/>`
    : `<g fill="#fff" opacity=".85"><ellipse cx="128" cy="14" rx="13" ry="3.6"/><ellipse cx="137" cy="11" rx="7.5" ry="3.6"/></g>`;
  // The sparkles: frost crystals that light up one after the other.
  const sparkles = rime
    ? FR_SPARKLES.map(([x, y, r], i) => {
        const motion = animate ? `<animate attributeName="opacity" values=".15;1;.15" dur="${FR_LOOP}s" begin="-${((i * FR_LOOP) / FR_SPARKLES.length).toFixed(2)}s" repeatCount="indefinite"/>` : "";
        return `<g class="spark" opacity=".9">${frCrystal(x, y, r)}${motion}</g>`;
      }).join("")
    : "";
  const dim = `<filter id="fr${uid}n"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope=".52"/>`).join("")}</feComponentTransfer></filter>`;
  return night ? `${sky}<defs>${dim}</defs><g filter="url(#fr${uid}n)">${base}</g>${sparkles}` : `${sky}${base}${sparkles}`;
};

// The hills behind the scene, edge to edge.
const frHills = (night) =>
  `<path d="M0 16 Q40 6 90 12 T190 8 T290 11 T380 6 V30 H0 Z" fill="${night ? "#1f3346" : "#cfe1c4"}"/><path d="M0 22 Q60 14 130 19 T260 17 T380 18 V30 H0 Z" fill="${night ? "#1a2c3c" : "#b9d6a8"}"/>`;


// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const frTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const frPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? frTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (frTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// ── Card ─────────────────────────────────────────────────────────────────────
class FrostCard extends RcCard {
  static tag = "frost-card";
  static i18n = FR_I18N;
  static defaults = {
    illustration: true,
    illustration_theme: "auto",
    show_subtitle: true,
    show_nights: true,
    animations: true,
  };

  // The home's weather entity.
  static getStubConfig(hass) {
    const found = hass ? frDiscover(hass, {}) : {};
    return found.weather ? { weather: found.weather } : {};
  }

  getCardSize() {
    return 6;
  }

  connectedCallback() {
    super.connectedCallback?.();
    // Without a live subscription, the forecasts are fetched again now and then.
    this._timer ??= setInterval(() => {
      if (this._fc && !this._live) this._fetch(this._fc.id);
    }, FR_REFRESH);
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._timer = undefined;
    this._unsubscribe();
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  // The roles' entities, looked for again only when the config, the registry or the list of entities changes.
  _roles() {
    const h = this._hass;
    return rcMemo((this._memo ||= {}), "roles", [this._config, h.entities, Object.keys(h.states).length], () => frDiscover(h, this._config));
  }

  // The weather entity's hourly and daily forecasts, followed live (weather/subscribe_forecast); without a connection,
  // or when the subscription is refused, fetched with weather.get_forecasts.
  _subscribe(id) {
    if (this._fc?.id === id) return;
    this._unsubscribe();
    this._fc = { id, hourly: null, daily: null };
    const conn = this._hass.connection;
    if (!conn?.subscribeMessage) {
      this._fetch(id);
      return;
    }
    this._live = true;
    for (const type of ["hourly", "daily"]) {
      const sub = Promise.resolve()
        .then(() =>
          conn.subscribeMessage(
            (ev) => {
              if (this._fc?.id !== id) return;
              this._fc[type] = ev?.forecast || [];
              this._sig = null;
              this._render();
            },
            { type: "weather/subscribe_forecast", forecast_type: type, entity_id: id },
          ),
        )
        .catch(() => {
          // Refused (no live forecasts for this entity, or no such type): fetched with weather.get_forecasts instead,
          // and again now and then.
          if (this._fc?.id !== id) return null;
          if (this._live) {
            this._live = false;
            this._fetch(id);
          }
          return null;
        });
      (this._subs ||= []).push(sub);
    }
  }

  _unsubscribe() {
    for (const sub of this._subs || []) sub.then((off) => typeof off === "function" && off()).catch(() => {});
    this._subs = [];
    this._fc = null;
    this._live = false;
  }

  async _fetch(id) {
    const h = this._hass;
    if (!h?.callWS) return;
    for (const type of ["hourly", "daily"]) {
      const r = await h
        .callWS({ type: "call_service", domain: "weather", service: "get_forecasts", target: { entity_id: id }, service_data: { type }, return_response: true })
        .catch(() => null);
      if (this._fc?.id !== id) return;
      this._fc[type] = r?.response?.[id]?.forecast ?? this._fc[type] ?? [];
    }
    this._sig = null;
    this._render();
  }

  _fmt(v, digits = 0) {
    try {
      return frIntl(Intl.NumberFormat, this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  // A temperature (°C) in the entity's unit: "−2 °C", or "28 °F".
  _deg(c, unit, digits = 0) {
    return `${this._fmt(frShown(c, unit), digits)} ${frFahrenheit(unit) ? "°F" : "°C"}`;
  }

  // A clock time in Home Assistant's zone and its time format (12 or 24 hours, else the language's).
  _time(t) {
    const tf = this._hass.locale?.time_format;
    try {
      return frIntl(Intl.DateTimeFormat, this._lang(), { hour: "2-digit", minute: "2-digit", timeZone: rcZone(this._hass), ...(tf === "12" || tf === "24" ? { hour12: tf === "12" } : {}) }).format(new Date(t));
    } catch {
      const p = rcParts(t, rcZone(this._hass));
      return `${String(p.h).padStart(2, "0")}:${String(p.mi).padStart(2, "0")}`;
    }
  }

  // A night's evening: "Tonight", then the weekday ("Mon").
  _night(n) {
    if (n.k === 0) return this._t("tonight");
    try {
      return frIntl(Intl.DateTimeFormat, this._lang(), { weekday: "short", timeZone: rcZone(this._hass) }).format(new Date(n.evening + FR_DAY / 2));
    } catch {
      return String(rcParts(n.evening, rcZone(this._hass)).d);
    }
  }

  // Tonight, the next nights and the card's state.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const roles = this._roles();
    const now = Date.now();
    const tz = rcZone(h);
    const wSt = roles.weather ? h.states[roles.weather] : undefined;
    if (wSt) this._subscribe(roles.weather);
    const tSt = roles.temperature ? h.states[roles.temperature] : undefined;
    const unit = wSt?.attributes?.temperature_unit || tSt?.attributes?.unit_of_measurement || h.config?.unit_system?.temperature || "°C";
    const windUnit = wSt?.attributes?.wind_speed_unit || "km/h";
    const thr = frCelsius(Number(c.threshold ?? (frFahrenheit(unit) ? 32 : 0)), unit) ?? 0;
    const current = frCelsius(frNum(tSt), tSt?.attributes?.unit_of_measurement || unit);
    const fc = this._fc?.id === roles.weather ? this._fc : null;
    const tonight = fc?.hourly ? frTonight(fc.hourly, { now, tz, thr, unit, windUnit, current }) : null;
    const nights = fc?.daily || tonight ? frNights(fc?.daily, { now, tz, thr, unit, tonight }) : [];
    const level = tonight?.level ?? nights[0]?.level ?? null;
    // Covered tonight: the helper turned on since the evening's day began, so yesterday's fleece is not counted.
    const cSt = roles.covered ? h.states[roles.covered] : undefined;
    const covered = cSt?.state === "on" && !(Date.parse(cSt.last_changed) < frWindow(now, tz).evening);
    const cold = FR_LEVELS.indexOf(level) >= FR_LEVELS.indexOf("frost");
    let state;
    if (!roles.weather || !wSt) state = "none";
    else if (wSt.state === "unavailable" || (fc && fc.hourly && fc.daily && !tonight && !nights.length)) state = "offline";
    else if (!fc || (!fc.hourly && !fc.daily) || level == null) state = "waiting";
    else if (cold && covered) state = "covered";
    else if (level === "hard") state = "hard";
    else if (level === "frost") state = "protect";
    else if (level === "risk") state = "risk";
    else state = "clear";
    // Cover the plants some 90 min before the ground freezes (to the quarter hour), be reminded half an hour before.
    const before = tonight?.from != null ? Math.floor((tonight.from - 90 * 60e3) / 9e5) * 9e5 : null;
    return {
      state,
      roles,
      unit,
      windUnit,
      thr,
      now,
      name: c.title || this._t("title"),
      tonight,
      nights,
      level,
      covered,
      cold,
      current,
      min: tonight?.air.air ?? nights[0]?.min ?? null,
      before,
      remindAt: before != null && before - 30 * 60e3 > now ? before - 30 * 60e3 : null,
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _nightTheme() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  // Unique per card: the SVG ids of several cards on one page never clash.
  _id() {
    this._uid ||= Math.random().toString(36).slice(2, 8);
    return this._uid;
  }

  // The illustrated header: the badge (the frost's icon, in the state's colour), the title and `sub` at the left, the
  // garden at the right, a 10 px ground strip edge to edge.
  _banner(m, sub, pill = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const night = this._nightTheme();
    const temp = m.current ?? m.tonight?.pts[0]?.air ?? m.min;
    const scene = frScene({ night, rime: m.cold, covered: m.covered, temp, animate: this._animate(), uid: this._id() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}${m.cold ? " rime" : ""}">
        <svg class="hills" viewBox="0 0 380 30" preserveAspectRatio="none" aria-hidden="true">${frHills(night)}</svg>
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge"><ha-icon icon="mdi:snowflake-thermometer"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="0 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see frPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      frPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
  }

  // "−2 °C tonight".
  _sub(m) {
    if (m.min == null || ["none", "offline", "waiting"].includes(m.state)) return "";
    return rcEsc(this._t("sub_tonight", { v: this._deg(m.min, m.unit) }));
  }

  _status(m) {
    return this._t(`st_${m.state === "none" ? "offline" : m.state}`);
  }

  // The advice, only when tonight needs protecting and the plants are not covered yet.
  _advice(m) {
    if (!["protect", "hard"].includes(m.state)) return "";
    const t = m.tonight;
    const when = m.before == null ? "" : m.before <= m.now ? this._t("adv_now") : this._t("adv_before", { t: this._time(m.before) });
    const span = t?.from != null ? this._t("adv_frost", { a: this._time(Math.max(t.from, m.now)), b: this._time(t.to) }) : "";
    const line = [when, span].filter(Boolean).join(" · ");
    return `<div class="adv"><span class="ai"><ha-icon icon="mdi:sprout-outline"></ha-icon></span><span class="ax"><span class="an">${rcEsc(this._t(m.state === "hard" ? "adv_hard" : "adv_title"))}</span>${
      line ? `<span class="al">${rcEsc(line)}</span>` : ""
    }</span></div>`;
  }

  // Tonight hour by hour: the air and the ground (estimated) against time, the zone under the threshold shaded, the
  // lowest ground point marked.
  _curve(m) {
    const t = m.tonight;
    if (!t || t.pts.length < 2) return "";
    const W = 320;
    const H = 72;
    const pad = { l: 6, r: 6, t: 8, b: 16 };
    const x0 = t.pts[0].t;
    const x1 = Math.max(t.pts.at(-1).t, x0 + FR_HOUR);
    const vals = t.pts.flatMap((p) => [p.air, p.ground]).concat(m.thr);
    const lo = Math.floor(Math.min(...vals) - 1);
    const hi = Math.ceil(Math.max(...vals) + 1);
    const X = (v) => pad.l + ((v - x0) / (x1 - x0)) * (W - pad.l - pad.r);
    const Y = (v) => pad.t + ((hi - v) / (hi - lo || 1)) * (H - pad.t - pad.b);
    const line = (k) => t.pts.map((p, i) => `${i ? "L" : "M"}${X(p.t).toFixed(1)} ${Y(p[k]).toFixed(1)}`).join(" ");
    const zero = Y(m.thr);
    const ticks = t.pts
      .filter((p) => rcParts(p.t, rcZone(this._hass)).h % 3 === 0 && rcParts(p.t, rcZone(this._hass)).mi === 0)
      .map((p) => {
        const x = X(p.t);
        // The first and the last labels kept inside the chart.
        const anchor = x < 30 ? "start" : x > W - 30 ? "end" : "middle";
        return `<text x="${x.toFixed(1)}" y="${H - 3}" text-anchor="${anchor}">${rcEsc(this._time(p.t))}</text>`;
      })
      .join("");
    const g = t.ground;
    const mark = `<circle cx="${X(g.t).toFixed(1)}" cy="${Y(g.ground).toFixed(1)}" r="3" fill="var(--fr-g)" stroke="var(--card-background-color, #fff)" stroke-width="1.5"/>`;
    const svg = `<svg class="cv" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${rcEsc(this._t("tonight_hourly"))}">
      <rect x="${pad.l}" y="${zero.toFixed(1)}" width="${W - pad.l - pad.r}" height="${Math.max(0, H - pad.b - zero).toFixed(1)}" fill="var(--fr-g)" opacity=".12"/>
      <path d="M${pad.l} ${zero.toFixed(1)} H${W - pad.r}" stroke="var(--secondary-text-color)" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>
      <path d="${line("ground")}" fill="none" stroke="var(--fr-g)" stroke-width="2" stroke-linejoin="round"/>
      <path d="${line("air")}" fill="none" stroke="var(--fr-a)" stroke-width="2" stroke-linejoin="round"/>${mark}${ticks}</svg>`;
    const legend = `<div class="lg"><span><i style="background:var(--fr-a)"></i>${rcEsc(this._t("air"))}</span><span><i style="background:var(--fr-g)"></i>${rcEsc(this._t("ground"))}</span><span><i class="z"></i>${rcEsc(this._deg(m.thr, m.unit))}</span></div>`;
    const low = `<span class="rd">${rcEsc(this._t("low_at", { v: this._deg(g.ground, m.unit, 1), t: this._time(g.t) }))}</span>`;
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("tonight_hourly"))}</span>${low}</div><div class="box">${svg}${legend}</div></div>`;
  }

  // The night's figures: how long the ground freezes, the wind, the clouds and the dew point.
  _stats(m) {
    const t = m.tonight;
    if (!t) return "";
    const out = [];
    if (t.from != null && t.to != null) {
      const mins = Math.round((t.to - t.from) / 60e3);
      out.push(["frost_lasts", this._t("duration", { h: Math.floor(mins / 60), m: String(mins % 60).padStart(2, "0") })]);
    }
    if (t.wind != null) out.push(["wind", `${this._fmt(t.wind)} ${m.windUnit}`]);
    if (t.clouds != null) out.push(["clouds", `${this._fmt(t.clouds)} %`]);
    if (t.dew != null) out.push(["dew", this._deg(t.dew, m.unit)]);
    if (!out.length) return "";
    return `<div class="sts">${out.map(([k, v]) => `<div class="sx"><span class="sk">${rcEsc(this._t(k))}</span><span class="sv">${rcEsc(v)}</span></div>`).join("")}</div>`;
  }

  // Tonight and the four nights after it: the evening, the lowest temperature, the level.
  _nights(m) {
    if (this._config.show_nights === false || m.nights.length < 2) return "";
    const tiles = m.nights
      .map(
        (n) =>
          `<div class="nt l-${n.level}${n.k === 0 ? " now" : ""}"><span class="nd">${rcEsc(this._night(n))}</span><span class="nv">${rcEsc(this._fmt(frShown(n.min, m.unit)))}°</span><span class="nl"><i></i>${rcEsc(this._t(`lv_${n.level}`))}</span></div>`,
      )
      .join("");
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("next_nights"))}</span></div><div class="ns">${tiles}</div></div>`;
  }

  // "Plants covered" toggles the `covered` helper; "Remind me" runs `remind_action` (a script gets the time as `at`).
  _actions(m) {
    const r = m.roles;
    const out = [];
    if (r.covered && m.state !== "clear")
      out.push(`<button class="btn${m.covered ? " on" : ""}" data-cover="${rcEsc(r.covered)}" aria-pressed="${m.covered}"><ha-icon icon="mdi:sprout-outline"></ha-icon><span>${rcEsc(this._t("covered"))}</span></button>`);
    if (r.remind_action && ["protect", "hard", "risk"].includes(m.state)) {
      const at = m.remindAt != null ? this._time(m.remindAt) : "";
      out.push(`<button class="btn" data-remind="${rcEsc(r.remind_action)}" data-at="${rcEsc(at)}"><ha-icon icon="mdi:bell-outline"></ha-icon><span>${rcEsc(at ? this._t("remind_at", { t: at }) : this._t("remind"))}</span></button>`);
    }
    return out.length ? `<div class="acts">${out.join("")}</div>` : "";
  }

  _remind(id, at) {
    const h = this._hass;
    const [domain] = id.split(".");
    if (domain === "script") return rcCall(h, "script", "turn_on", { entity_id: id, ...(at ? { variables: { at } } : {}) });
    if (domain === "input_button" || domain === "button") return rcCall(h, domain, "press", { entity_id: id });
    if (domain === "automation") return rcCall(h, "automation", "trigger", { entity_id: id });
    return rcCall(h, domain, "turn_on", { entity_id: id });
  }

  _draw(m) {
    const c = this._config;
    const status = this._status(m);
    const t = m.tonight;
    const parts = [m.state, m.min, m.covered, m.current, m.before, m.remindAt, t?.pts, m.nights, m.roles, this._nightTheme(), this._dark()];
    if (!this._changed(parts)) return;
    const sub = this._sub(m);
    const subHtml = c.show_subtitle !== false && sub ? `<div class="subt">${sub}</div>` : "";
    const pill = ["none", "waiting"].includes(m.state) ? "" : status;
    const head =
      c.illustration !== false
        ? this._banner(m, subHtml, pill)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="mdi:snowflake-thermometer"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${pill ? `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>` : ""}</div>${subHtml}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    if (["none", "offline", "waiting"].includes(m.state)) {
      const hint = { none: "no_weather", offline: "st_offline", waiting: "waiting" }[m.state];
      if (this._paint(m.state, `${head}<div class="hint">${rcEsc(this._t(hint))}</div>`, "", dk)) this._fitPill();
      return;
    }
    if (this._paint(m.state, head + this._advice(m) + this._curve(m) + this._stats(m) + this._nights(m) + this._actions(m), "", dk)) this._fitPill();
  }

  _bindAfter(root) {
    for (const b of root.querySelectorAll("[data-cover]") || []) b.addEventListener("click", () => rcCall(this._hass, "homeassistant", "toggle", { entity_id: b.dataset.cover }));
    for (const b of root.querySelectorAll("[data-remind]") || []) b.addEventListener("click", () => this._remind(b.dataset.remind, b.dataset.at));
  }

  static styles = `
    ha-card { --fr-a: #e67700; --fr-g: #11849a; }
    ha-card.lvl-hard { --c: #e03131; }
    ha-card.lvl-protect { --c: #11849a; }
    ha-card.lvl-risk { --c: #e67700; }
    ha-card.lvl-covered, ha-card.lvl-clear { --c: #2f9e44; }
    ha-card.lvl-offline, ha-card.lvl-none, ha-card.lvl-waiting { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .hint { margin-top: 10px; border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--secondary-text-color); background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .sec { margin-top: 12px; }
    .sh { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 0 2px 8px; }
    .sh .st { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); }
    .rd { font-size: 12px; font-weight: 700; color: color-mix(in srgb, var(--fr-g) 80%, var(--primary-text-color)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    /* The advice: a tinted box with its sprout, only when tonight needs protecting. */
    .adv { display: flex; gap: 10px; align-items: center; margin-top: 12px; padding: 10px 12px; border-radius: 10px;
           background: color-mix(in srgb, var(--c) 10%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 30%, transparent); }
    .ai { flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; color: var(--c); background: color-mix(in srgb, var(--c) 16%, transparent); }
    .ai ha-icon { --mdc-icon-size: 18px; }
    .ax { display: flex; flex-direction: column; min-width: 0; }
    .an { font-size: 13px; font-weight: 600; color: var(--primary-text-color); }
    .al { font-size: 12px; margin-top: 1px; color: color-mix(in srgb, var(--c) 75%, var(--primary-text-color)); }
    /* Tonight hour by hour. */
    .box { border-radius: 10px; padding: 8px 8px 6px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .cv { display: block; width: 100%; height: 72px; overflow: visible; }
    .cv text { font-size: 9px; fill: var(--secondary-text-color); }
    .lg { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 4px; font-size: 11px; color: var(--secondary-text-color); }
    .lg span { display: inline-flex; align-items: center; gap: 4px; }
    .lg i { width: 10px; height: 3px; border-radius: 2px; }
    .lg i.z { height: 0; border-top: 1px dashed var(--secondary-text-color); }
    /* The night's figures. */
    .sts { display: grid; grid-template-columns: repeat(auto-fit, minmax(64px, 1fr)); gap: 8px; margin-top: 10px; }
    .sx { display: flex; flex-direction: column; min-width: 0; padding: 8px 10px; border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .sk { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sv { font-size: 14px; font-weight: 600; color: var(--primary-text-color); white-space: nowrap; }
    /* The next nights. */
    .ns { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
    .nt { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; padding: 6px 2px; border-radius: 10px;
          background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .nt.now { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--t) 70%, transparent); background: color-mix(in srgb, var(--t) 10%, transparent); }
    .l-none { --t: #2f9e44; } .l-risk { --t: #e67700; } .l-frost { --t: #11849a; } .l-hard { --t: #e03131; }
    .nd { font-size: 11px; color: var(--secondary-text-color); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .nv { font-size: 16px; font-weight: 700; color: color-mix(in srgb, var(--t) 75%, var(--primary-text-color)); }
    .nl { display: inline-flex; align-items: center; gap: 3px; font-size: 10px; color: var(--secondary-text-color); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .nl i { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--t); }
    /* Actions: outlined, never filled. */
    .acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .btn { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; box-sizing: border-box; border-radius: 999px;
           font-size: 12px; font-weight: 500; color: var(--primary-text-color); background: transparent;
           border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); }
    .btn:hover { background: color-mix(in srgb, var(--c) 8%, transparent); }
    .btn ha-icon { --mdc-icon-size: 16px; color: var(--c); }
    .btn:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .btn.on { border-color: color-mix(in srgb, #2f9e44 55%, transparent); background: color-mix(in srgb, #2f9e44 10%, transparent); }
    .btn.on ha-icon { color: #2f9e44; }
    @container (max-width: 300px) { .ns { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ns .nt:nth-child(n+4) { display: none; } }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the sky at the left, the garden at the right, hills
       behind, a 10 px ground strip at the bottom. The badge's icon is in the state's colour, grey when idle. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden; background: linear-gradient(#cfe2f4, #f1f6fa);
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(230px, 60%); }
    .banner.night { background: linear-gradient(#0d1729, #22344f); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-offline .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-offline .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .hills { position: absolute; left: 0; right: 0; bottom: 10px; width: 100%; height: 30px; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    .banner .room { position: absolute; right: 0; bottom: 10px; width: var(--sw); height: calc(80px * var(--sk, 1)); }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: #6b4a2e; box-shadow: inset 0 2px 0 #8fbf6a; }
    .banner.night .ground { background: #2e2116; box-shadow: inset 0 2px 0 #2c4a33; }
    .banner.rime .ground { box-shadow: inset 0 2px 0 #e6f1f5; }
    .banner.night.rime .ground { box-shadow: inset 0 2px 0 #6f8796; }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see frPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(230px, 50%); }
    /* Narrower cards: the scene is drawn smaller (75 %, 62 %, then 50 % of its height, its left part cropped). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 172px; --sk: .75; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 129px; --sk: .62; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 80px; --sk: .5; } }
    /* The chips that do not fit wrap to a second line, hidden: never a chip cut to "R…". */
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); }
    .banner.night .r { background: rgba(10,20,40,.4); }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const frSchema = (booleans) => (lang) => [
  { name: "weather", selector: { entity: { domain: "weather" } } },
  { name: "temperature", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
  { name: "threshold", selector: { number: { min: -10, max: 40, step: 0.5, mode: "box" } } },
  { name: "covered", selector: { entity: { domain: ["input_boolean", "switch"] } } },
  { name: "remind_action", selector: { entity: { domain: ["script", "automation", "input_button", "button", "scene"] } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(FR_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(FR_I18N, lang, "language"),
];

const FR_HELPERS = ["weather", "temperature", "threshold", "covered", "remind_action", "zoom", "language"];

const FrostCardEditor = rcEditor({
  card: FrostCard,
  helpers: FR_HELPERS,
  schema: frSchema(["show_title", "show_subtitle", "illustration", "show_nights", "animations"]),
});

rcRegister(FrostCard, FrostCardEditor, "Frost Card", "Tonight's frost in the garden, illustrated: whether to cover the plants, the night hour by hour and the next nights");

// ── Mini card ────────────────────────────────────────────────────────────────
// The frost on two lines: the banner alone, tonight's lowest and when the ground freezes as chips; the zoom button
// opens the full card.
class FrostMiniCard extends rcMini(FrostCard, "frost-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const night = this._nightTheme();
    if (!this._changed(["mini", m.state, m.min, m.covered, m.current, m.tonight?.from, m.tonight?.to, night, this._dark()])) return;
    const status = this._status(m);
    const r = m.roles;
    const chip = (text, id) => `<button class="r" data-id="${rcEsc(id || "")}" title="${rcEsc(text)}"><span>${rcEsc(text)}</span></button>`;
    const t = m.tonight;
    const chips = {
      none: () => chip(this._t("no_weather")),
      offline: () => "",
      waiting: () => chip(this._t("waiting"), r.weather),
    }[m.state]?.() ??
      [
        m.min != null && chip(this._t("sub_tonight", { v: this._deg(m.min, m.unit) }), r.weather),
        t?.from != null && chip(this._t("frost_span", { a: this._time(Math.max(t.from, m.now)), b: this._time(t.to) }), r.weather),
        m.current != null && chip(this._t("now_v", { v: this._deg(m.current, m.unit) }), r.temperature),
      ]
        .filter(Boolean)
        .join("");
    const pill = ["none", "waiting"].includes(m.state) ? "" : status;
    const c = this._config;
    // `illustration: false`: the plain mini card, like the full card's plain header.
    const banner = c.illustration !== false;
    const drawn = banner
      ? this._fill(`lvl-${m.state} bn${this._dark() ? " dk" : ""}`, this._banner(m, chips ? `<div class="rs">${chips}</div>` : "", pill))
      : this._paintMini({ level: m.state, icon: "mdi:snowflake-thermometer", status: pill, chips, cls: this._dark() ? " dk" : "", bindChips: false, title: m.name });
    if (!drawn) return;
    const root = this.shadowRoot;
    if (banner && c.navigation_path) rcBindNav(root.querySelector(".head"), c.navigation_path);
    for (const el of root.querySelectorAll(".r[data-id]")) if (el.dataset.id) el.addEventListener("click", () => rcMoreInfo(this, el.dataset.id));
    this._fitPill();
  }
}

const FrostMiniCardEditor = rcEditor({
  card: FrostMiniCard,
  helpers: FR_HELPERS,
  schema: frSchema(["show_title", "show_subtitle", "illustration", "show_nights", "animations", "zoom"]),
});

rcRegister(FrostMiniCard, FrostMiniCardEditor, "Frost Mini Card", "Tonight's frost on two lines: the lowest temperature and when the ground freezes, with a zoom to the full card");
