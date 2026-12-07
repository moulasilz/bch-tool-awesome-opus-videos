---
name: awesome-opus5-5-videos
description: Browse, search, and adapt 703 viral code-driven animation prompts (motion graphics, explainers, 3D Three.js/GLSL scenes, Canvas/SVG/GSAP animations) from awesome-opus5-5-videos into rendered videos using either HyperFrames or Remotion. Duyệt, tìm kiếm và chuyển thể 703 prompt làm video bằng code (motion graphics, explainer, cảnh 3D Three.js/GLSL, Canvas/SVG/GSAP) sang video hoàn chỉnh bằng HyperFrames hoặc Remotion.
---

# awesome-opus5-5-videos: Code-Animation Prompt Library -> HyperFrames & Remotion

A curated library of **703 code-animation prompts** in `data/videos.json` and `prompts/<slug>.md`, spanning:
- `motion` (369) — kinetic typography, UI/brand motion graphics
- `3d` (117) — Three.js, GLSL shaders, WebGL worlds
- `explainer` (116) — visual storytelling, diagrams, educational breakdowns
- `interactive` (101) — simulations, games, physics, procedural Canvas

Use this skill when the user wants inspiration, wants to find a reference prompt/style, or wants to recreate/adapt one of these animations into a real MP4 video with **HyperFrames** or **Remotion**.

---

## Step 1: Search Prompts Without Flooding Context

Never read all of `data/videos.json` directly into context. Use the zero-dependency search script:

```powershell
# Dataset overview
node "<SKILL_DIR>/scripts/search-prompts.mjs" --stats

# Search by keyword, category, and/or tech tag
node "<SKILL_DIR>/scripts/search-prompts.mjs" --query "shader" --category 3d --limit 10
node "<SKILL_DIR>/scripts/search-prompts.mjs" --tag gsap --remake-only --limit 15

# Inspect a specific entry
node "<SKILL_DIR>/scripts/search-prompts.mjs" --show <slug>
```

Available categories: `motion`, `explainer`, `3d`, `interactive`.
Common tags: `canvas`, `svg`, `threejs`, `shader`, `gsap`, `css`, `audio`, `playable`, `particles`, `pixel`, `webgl`, `physics`.

Once you pick a candidate, read `prompts/<slug>.md` to see the exact prompt and creator post details.

---

## Step 2: Choose Target Runtime (HyperFrames vs. Remotion)

If the user did not specify a runtime, choose based on the prompt's `tech_tags` and goal (or ask briefly):
- **HyperFrames (default for HTML/CSS/SVG/GSAP/Canvas/Three.js/GLSL):** Ideal because most prompts here are native browser code (Canvas/SVG/GSAP/Three.js/GLSL) and HyperFrames renders them frame-accurately to MP4 while keeping timing/variables editable in Studio.
- **Remotion:** Ideal if the user wants a React/TSX component project, wants to combine with `video-shotcraft` shot cards / Ink Press / Motion Workbench, or explicitly asks for Remotion.

---

## Workflow A: Build & Render with HyperFrames

Read and follow the installed `hyperframes` and `remotion-to-hyperframes` (for Hosted Canvas/Three.js/GLSL rules) skills. On this Windows machine, run HyperFrames CLI via:

```powershell
node "~/.gemini/config/plugins/hyperframes/skills/hyperframes/scripts/plugin-cli.mjs" <command>
```

1. **Scaffold project:** `init <project-dir> --skip-skills --skill=hyperframes` (inside user's workspace or `scratch/`).
2. **Choose integration level from `tech_tags`:**
   - **Native (`svg`, `gsap`, `css`):** Implement the prompt directly as HTML/SVG + paused GSAP timeline (`window.__timelines["<id>"] = tl`), using `class="clip"`, `data-start`, `data-duration`, and variables (`data-composition-variables`, `data-var-text`, `var(--id)`).
   - **Hosted (`canvas`, `threejs`, `shader`, `webgl`, `particles`, `physics`):** Adapt the prompt's draw/render loop so it renders for **arbitrary timeline time `t`** via HyperFrames' seek protocol instead of wall-clock `requestAnimationFrame` or `Date.now()` (`hyperframes/references/runtimes.md`).
3. **Deterministic & Audio Contract:**
   - Replace `Math.random()` / `Date.now()` / `performance.now()` with a seeded PRNG (e.g. `mulberry32`) and timeline time.
   - Set explicit `data-duration` on root (default `1920x1080`, `30` fps).
   - Give every `<audio>` an `id`.
4. **Verify & Render:**
   - Run `check --json` and fix all errors.
   - Run `snapshot --review` to inspect frames visually.
   - Run `preview` or `render` to output the final MP4.

---

## Workflow B: Build & Render with Remotion

1. **Create or reuse a Remotion project:**
   - You can scaffold from `~/.gemini/config/skills/video-shotcraft/template` (already has Remotion `4.0.484`, React 19, TypeScript, and headless browser installed) or a project's existing Remotion setup.
   - Use `npm.cmd` and `npx.cmd` in PowerShell (never bare `npm`/`npx` if ExecutionPolicy blocks `.ps1`).
2. **Adapt code-animation techniques deterministically:**
   - **SVG / CSS / Motion Graphics:** Drive all motion from `useCurrentFrame()` + `useVideoConfig()` + `interpolate()` / `spring()` / `Easing`.
   - **Canvas / Particles / Shaders:** Draw inside a `<canvas ref={...}>` inside `useEffect` keyed by `[frame, width, height, fps]`, computing particle/physics states analytically or via deterministic step simulation from a fixed seed (`mulberry32`). Never use `requestAnimationFrame` or `Math.random()`.
   - **Three.js (`threejs`):** Use `@remotion/three` (`<ThreeCanvas>`) and drive camera/uniforms/meshes purely from `frame / fps`.
   - **Audio:** Add SFX/BGM via `<Audio>` (e.g., from `video-shotcraft/assets/audio/bgm/` or Freesound).
3. **Verify & Render:**
   - Render key test frames first: `npx.cmd remotion still src/index.ts <CompId> out/check-0.png --frame=0`
   - Visually inspect frames, then render full video: `npx.cmd remotion render src/index.ts <CompId> out/video.mp4`

---

## Adaptation Quality Checklist

- **Resolution & Aspect Ratio:** Default `1920x1080` at `30 fps` (or `1080x1920` for vertical Shorts/Reels if requested).
- **Determinism:** Zero `Math.random()`, `Date.now()`, `requestAnimationFrame` clocks, or network dependencies at render time.
- **Pacing:** Add clean entrance/exit easing and `0.5s–1.0s` hold frames on final hero text/states so the video does not cut abruptly.
