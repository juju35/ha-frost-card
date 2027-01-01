# ha-frost-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-frost-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-frost-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-frost-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-frost-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-frost-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-frost-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-frost-card)](https://github.com/juju35/ha-frost-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-frost-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/images/icon.svg" alt="Frost Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-frost-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://www.met.no"><img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/images/met.png" alt="Met.no" height="48"></a>&nbsp;&nbsp;
  <a href="https://meteofrance.com"><img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/images/meteo_france.png" alt="Météo-France" height="48"></a>&nbsp;&nbsp;
  <a href="https://openweathermap.org"><img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/images/openweathermap.png" alt="OpenWeatherMap" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.accuweather.com"><img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/images/accuweather.png" alt="AccuWeather" height="48"></a>
</p>

An illustrated Lovelace card for **frost in the garden**: whether to cover the plants tonight and until when, the night hour by hour (the air and the ground), how long the frost lasts, and the next nights.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-frost-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Frost](#screenshots) | `custom:frost-card` | The advice when tonight needs protecting, tonight hour by hour (the air and the ground, estimated, the zone under the threshold), how long the frost lasts, the wind, the clouds and the dew point, the next five nights, and the *Plants covered* and *Remind me* buttons, under the garden drawn white with hoarfrost. |
| [Frost mini](#frost-mini) | `custom:frost-mini-card` | The garden on two lines: tonight's lowest and when the ground freezes, with a zoom to the full card. |

| Protect tonight | Plants covered |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-protect.png" alt="Protect tonight" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-covered.png" alt="Plants covered" width="400"> |

## Features

- **Should I cover the plants?** The status says it at a glance — *Hard frost*, *Protect tonight*, *Frost risk*, *Plants covered*, *No frost* — and, when tonight needs protecting, a banner tells what to do and by when: *Before 22:00 · frost from 23:40 to 09:00 on the ground*
- **Tonight, hour by hour**, from 18:00 to 09:00: the air (2 m, the forecast) and the **ground**, estimated colder than the air under a clear and calm sky (up to 3 °C), the zone under the threshold shaded and the lowest point marked
- **The night's figures**: how long the ground stays under the threshold, the wind, the clouds and the dew point (the forecast's, or worked out from the humidity)
- **The next nights**: tonight and the four after it, each with its lowest temperature and its level — none, risk (within 2 °C of the threshold), frost, hard (3 °C under it)
- **Plants covered**: one tap turns the `covered` helper on and off; covered, the card says so and the bed is drawn under its fleece tunnel. Only a helper turned on since the evening's day began counts, so yesterday's fleece needs no automation to reset it
- **Remind me**: runs `remind_action` — a script gets the time to be reminded at (half an hour before the advice) as `at`
- **Illustrated header**: a young apple tree in blossom, a raised bed with its seedlings, a glass cloche, a garden thermometer whose column follows the temperature outside and a puddle; on a frosty night the grass turns white, the puddle ices over and **frost crystals sparkle**; night with a dark theme
- **Followed live**: the forecasts come from Home Assistant as they change (`weather/subscribe_forecast`)
- **°C or °F**: read and shown in the weather entity's unit, the threshold too
- **Mini card**: the garden on two lines with tonight's lowest, when the ground freezes and the temperature now; its zoom button opens the full card in place
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

Any [weather](https://www.home-assistant.io/integrations/weather/) entity with an hourly forecast works (a daily forecast alone gives the next nights, without the hour by hour). Among them:

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/images/met.png" alt="Met.no" width="16"> | [Meteorologisk institutt (Met.no)](https://www.home-assistant.io/integrations/met/) (built in) | Hourly and daily forecasts: temperature, clouds, wind, dew point |
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/images/meteo_france.png" alt="Météo-France" width="16"> | [Météo-France](https://www.home-assistant.io/integrations/meteo_france/) (built in) | Hourly and daily forecasts: temperature, clouds, wind, humidity |
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/images/openweathermap.png" alt="OpenWeatherMap" width="16"> | [OpenWeatherMap](https://www.home-assistant.io/integrations/openweathermap/) (built in) | Hourly and daily forecasts: temperature, clouds, wind, dew point |
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/images/accuweather.png" alt="AccuWeather" width="16"> | [AccuWeather](https://www.home-assistant.io/integrations/accuweather/) (built in) | Hourly and daily forecasts: temperature, clouds, wind, dew point |
| | [Input boolean](https://www.home-assistant.io/integrations/input_boolean/) / [Script](https://www.home-assistant.io/integrations/script/) (built in) | The *Plants covered* helper and the reminder |

## Prerequisites

- Home Assistant 2024.8 or later
- A weather entity, ideally with an hourly forecast
- Optional: an outdoor temperature sensor, an [input_boolean](https://www.home-assistant.io/integrations/input_boolean/) for *Plants covered* and a [script](https://www.home-assistant.io/integrations/script/) for *Remind me*

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-frost-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-frost-card` — Type: **Dashboard**
3. Open **Frost Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-frost-card/ha-frost-card.js`.

### Manual

1. Download `ha-frost-card.js` and the `ha-frost-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-frost-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-frost-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor. In YAML:

```yaml
# The home's weather entity, found by itself
type: custom:frost-card

# Everything by hand, a threshold of 1 °C for the tender plants
type: custom:frost-card
weather: weather.home
temperature: sensor.outdoor_temperature
threshold: 1
covered: input_boolean.plants_covered
remind_action: script.frost_reminder

# Two lines on a phone dashboard
type: custom:frost-mini-card
weather: weather.home
```

A reminder script that gets the time from the card, in `scripts.yaml`:

```yaml
frost_reminder:
  alias: Frost reminder
  fields:
    at:
      description: The time to be reminded at (HH:MM)
  sequence:
    - wait_for_trigger:
        - trigger: time
          at: "{{ at ~ ':00' }}"
      timeout: "12:00:00"
    - action: notify.notify
      data:
        message: Time to cover the plants
```

| Option | Type | Default | Description |
|---|---|---|---|
| `weather` | string | the first weather entity | Both: the weather entity whose forecasts are read (one with an hourly forecast is preferred) |
| `temperature` | string | found by name | Both: the temperature outside now (a sensor named *outdoor*, *outside*, *garden*…), the first point of the night once it has begun |
| `threshold` | number | `0` °C (`32` °F) | Both: the frost threshold, in the weather entity's unit |
| `covered` | string | | Both: an input_boolean (or a switch) the *Plants covered* button turns on and off |
| `remind_action` | string | | Both: a script (given the time as `at`), an automation or a button run by *Remind me* |
| `title` | string | `Frost` | Card title |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: tonight's lowest under the title |
| `show_nights` | boolean | `true` | Both: the next nights |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: the hoarfrost sparkling on a frosty night. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

## Screenshots

| Protect tonight | Hard frost | Frost risk |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-protect.png" alt="Protect tonight" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-hard.png" alt="Hard frost" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-risk.png" alt="Frost risk" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-protect-dark.png" alt="Protect tonight, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-hard-dark.png" alt="Hard frost, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-risk-dark.png" alt="Frost risk, dark" width="400"> |

| Plants covered | No frost | Narrow |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-covered.png" alt="Plants covered" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-clear.png" alt="No frost" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-covered-dark.png" alt="Plants covered, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-clear-dark.png" alt="No frost, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-narrow-dark.png" alt="Narrow, dark" width="300"> |

### Animations

**Hoarfrost**: on a frosty night, frost crystals sparkle on the grass and the tree, one after the other (still with `animations: false`, or when the system asks for reduced motion; without frost nothing moves).

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-sparkle.gif" alt="Hoarfrost animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-sparkle-dark.gif" alt="Hoarfrost animation, dark" width="400"> |

### Frost mini

| Protect tonight | No frost | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-mini-protect.png" alt="Mini, protect tonight" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-mini-clear.png" alt="Mini, no frost" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-mini-zoom.png" alt="Mini, zoomed in" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-mini-protect-dark.png" alt="Mini, protect tonight, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-mini-clear-dark.png" alt="Mini, no frost, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-frost-card/main/screenshots/frost-mini-zoom-dark.png" alt="Mini, zoomed in, dark" width="400"> |

## How it works

- **Forecasts**: the weather entity's hourly and daily forecasts, followed live (`weather/subscribe_forecast`); without a live connection, `weather.get_forecasts`, fetched again every 30 minutes
- **Tonight**: from 18:00 to 09:00 in Home Assistant's time zone (before 09:00, the night that is ending), from the hourly forecast; once the night has begun, the outdoor sensor's reading is its first point
- **The ground**: the air minus up to 3 °C, the full drop under a clear sky (no clouds) and no wind, none under an overcast sky or from 20 km/h of wind — an estimate of the grass temperature, where frost forms first
- **Levels**: *hard* when the air goes 3 °C under the threshold; *frost* when the ground reaches it; *risk* when the ground comes within 2 °C of it; else *none*
- **Advice**: shown for a frost or a hard frost not covered yet — cover the plants some 90 minutes before the ground freezes (to the quarter hour), *Now* once that time is past; *Remind me* half an hour earlier
- **The next nights**: night *k* runs from the evening of that day to the morning after, whose daily low it takes
- **°F**: readings are kept in °C and shown in the weather entity's unit; the threshold is read in it
- **Plants covered**: `homeassistant.toggle` on the helper; while it is on, a frosty night reads *Plants covered* (reset it in the morning with an automation of your own)

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-frost-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock garden into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/frost-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-frost-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-frost-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-frost-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
