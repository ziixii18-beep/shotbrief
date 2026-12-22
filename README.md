# ShotBrief — Creative Production Toolkit

**ShotBrief** is a lightweight, local-first, open-source tool for designers, filmmakers and AI-assisted creative teams. It translates a shared creative brief into consistent per-shot prompts and an editable production shot list.

## Why this exists

AI-assisted campaigns often use multiple image and video tools. Creative direction, continuity notes, aspect ratios and camera instructions are repeatedly rewritten by hand. ShotBrief brings those details into a portable, model-agnostic workspace. It does not call any AI service and makes no promise of improved model outputs.

## Features

- Shared creative direction, palette, lighting, format and continuity rules.
- An editable shot plan with framing, subject, camera movement, duration and shot-specific notes.
- Live per-shot and batch prompt previews.
- Duplicate, reorder and delete shots; calculate total duration.
- Export plain text prompts, CSV shot lists and portable JSON project files.
- Import a saved JSON project or load a fictional demo.
- Browser-local autosave; no API keys, login, external scripts or tracking.

## Getting started

Clone or download the project. Serve these files through a static HTTP server; ES modules may not work when opened directly as a local file.

With Node.js 20+:

1. Run `npm run serve`.
2. Visit the URL printed in the terminal (usually `http://localhost:8080`).

The serve command uses the `http-server` package via npx; it may require a first-time download. Alternatively, use an existing local static server or deploy the folder to a static hosting platform, including Netlify. No application build or backend is required.

Start with **Load sample** to explore an example, then create a new project. The supplied sample is fictional. Avoid placing sensitive or client-confidential information in a publicly shared project.

## Testing

`npm test` runs the built-in Node.js tests. The core module is dependency-free. These tests cover data normalization, ID uniqueness, runtime, prompt composition, exports and JSON roundtrips.

## Contribute

We welcome constructive issue reports or pull requests once the repository is published. Please include a reproducible example and explain the design/production workflow your proposed change improves. Keep the app lightweight, accessible, and model-agnostic. Do not include client-confidential content or API keys in sample projects or issue reports.

### Roadmap

- Additional shot-planning presets for editorial, architecture, interiors and products.
- Reusable custom prompt templates.
- Storyboard reference import and export.
- Localized labels and accessibility improvements.
- Optional integrations designed to retain user control over data.

## Project status

Initial prototype (v0.1.0). Not yet represented as having users, downloads, contributors, GitHub activity or ecosystem dependents. Usage and adoption can be documented after publication using actual evidence.

## License

MIT. See LICENSE.
