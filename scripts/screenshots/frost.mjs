// Renders the frost cards with a mock garden and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/frost.mjs
// Renders frost-protect, frost-hard, frost-risk, frost-covered, frost-clear, frost-narrow, frost-mini-protect,
// frost-mini-clear and frost-mini-zoom, each with its -dark twin (the hoarfrost GIFs: animations.mjs).
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false stills the sparkles, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
const scenes = ["protect", "hard", "risk", "covered", "clear"].flatMap((scene) => still(scene, { scene }));
await shoot({ prefix: "frost", tag: "frost-card", shots: [...scenes, ...still("narrow", { scene: "protect", width: 300 })], setup, ws: pageScript() });
await shoot({
  prefix: "frost-mini",
  tag: "frost-mini-card",
  shots: [...still("protect", { scene: "protect" }), ...still("clear", { scene: "clear" }), ...still("zoom", { scene: "protect", open: ".zoom" })],
  setup,
  ws: pageScript(),
});
