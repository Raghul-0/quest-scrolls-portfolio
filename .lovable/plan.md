## Goal

Turn the project into a fully static (no database) portfolio site with a landing chooser that lets visitors pick between **three** distinct portfolio experiences.

## 1. Strip out the database / admin layer

- Delete `src/routes/admin.tsx`, `src/routes/login.tsx`, `src/components/ProjectDetailPopup.tsx` (DB-driven), `src/lib/supabase-queries.ts`.
- Replace all DB reads with a single hardcoded content file: `src/content/portfolio.ts` (name, tagline, skills, projects, contact, resume URL).
- Refactor `StatusSection`, `SkillsSection`, `QuestsSection`, `JoinPartySection` so they read from `portfolio.ts` instead of Supabase.
- Remove Supabase imports from page components (keep `src/integrations/supabase/*` files untouched — they're auto-generated — they just won't be used).
- Drop `mem://features/admin-panel` from memory.

## 2. New landing chooser at `/`

- Move current RPG entry from `/` to `/rpg`.
- New `/` shows three large cards: **RPG Quest**, **Bubblegum**, **Cinematic Pro** — click navigates to the variant.

## 3. Variant B — "Bubblegum" (`/bubblegum`)

Y2K aesthetic with the picked palette (#ff6bcb, #ff3d8b, #4cc9f0, #7209b7).
- Chrome-text headline, glitter sparkles, sticker badges, heart cursors, marquee skills strip.
- Sections: Hero, About, Skills (sticker grid), Projects (polaroid cards), Contact (CD-case style).
- Fonts: a display script + a chunky sans (loaded via `<link>` in `__root.tsx`).
- Soft pop-in animations with Framer Motion.

## 4. Variant C — "Cinematic Pro" (`/pro`)

Single-page, both scroll-driven AND click-advanced (user can do either).
- Opening scene: **laptop falls from top** of screen → bounces → **explodes into parts** (screen, keyboard, trackpad, chips) that scatter → a **hand sweeps in and grabs the laptop back together** → assembled laptop screen lights up showing the portfolio.
- Then sections animate in as the user scrolls OR clicks a "Next scene" button: About → Experience → Projects → Skills → Contact.
- Clean professional palette: deep navy, white, single accent.
- Built with Framer Motion (keyframe timeline + `useScroll`/`useTransform` for scroll progress).

## Technical Notes

- Routes added: `src/routes/rpg.tsx`, `src/routes/bubblegum.tsx`, `src/routes/pro.tsx`. `src/routes/index.tsx` becomes the chooser.
- Each route gets its own `head()` metadata.
- New components: `src/components/bubblegum/*`, `src/components/pro/LaptopAssembly.tsx`, `src/components/pro/Scenes.tsx`.
- Laptop parts: lightweight inline SVGs (no new image assets needed) — keeps it crisp and animatable per-part.
- Memory updated: add three-variant note, remove admin/DB notes.

## Out of scope

- No new database, no auth.
- No changes to `src/integrations/supabase/*` (auto-generated files left in place but unused).