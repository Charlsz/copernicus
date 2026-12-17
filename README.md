# Copernicus

A daily NASA newspaper. Open the site and read today's edition—no landing page, no dashboard chrome.

The front page gathers the Astronomy Picture of the Day, the sunlit Earth, active natural events, upcoming asteroid passes, new Mars rover frames, newly listed exoplanets and the latest NASA photographs. Each has its own page with the full archive.

## Sources

Every feed was called repeatedly in December 2026. Only those that answered reliably with recent data are used.

| Feed | Used for | Key |
| --- | --- | --- |
| science.nasa.gov (APOD) | Picture of the day, back to 1995 | No |
| EPIC | Photographs of the sunlit Earth | No |
| EONET v3 | Active wildfires, storms, volcanoes | No |
| GIBS | Daily satellite map of the world | No |
| Mars raw images | Perseverance and Curiosity frames | No |
| JPL close approaches and fireballs | Asteroid passes, atmospheric impacts | No |
| NASA Exoplanet Archive | Newly listed planets | No |
| NASA Image and Video Library | Latest photographs and search | No |
| NeoWs (api.nasa.gov) | "Potentially hazardous" labels | Yes |
| APOD API (api.nasa.gov) | Backup for the picture of the day | Yes |

Left out: Mars Rover Photos and Earth Assets (not responding), InSight weather (stopped in 2020), DONKI (too unreliable when tested).

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

## Setup

```bash
npm install
```

Almost everything works without a key. For hazard labels, create `.env.local`:

```env
NASA_API_KEY=your_api_key_here
```

Get a free key at https://api.nasa.gov. Without one, the app uses `DEMO_KEY`, whose small quota runs out quickly; the pages then simply omit hazard labels.

```bash
npm run dev
```

Open http://localhost:3000

## License

MIT. See `LICENSE`.
