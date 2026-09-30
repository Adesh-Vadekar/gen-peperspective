# GENPERSONIA editorial social redesign

## Goal
Turn the current marketing-first experience into a polished, text-first social community inspired by Instagram’s browsing ergonomics, using the selected Editorial Dark Mode direction.

## Design commitments
- Keep GENPERSONIA’s identity and core promise around minds, ideas, and multiple perspectives.
- Use the selected Electric Violet palette: deep ink `#0B0B12`, warm white `#F4F1FA`, violet `#9B5CFF`, and cyan `#35C7C3`.
- Use Sora for headings and Manrope for body text.
- Favor crisp editorial surfaces, thin dividers, compact 8px-or-less corners, and strong type hierarchy; no gradients or decorative blobs.
- Use subtle reveal, navigation, and reaction feedback while respecting reduced-motion preferences.

## Build
1. Refresh the shared color, typography, spacing, border, and motion tokens.
2. Replace the public home’s large marketing hero with an app-first preview: compact header, perspective strip, central idea feed, discovery rail on desktop, and bottom navigation on mobile.
3. Rework the signed-in shell into familiar social navigation: persistent desktop rail, compact mobile header, and fixed mobile tab bar.
4. Restyle the feed composer and post cards around author identity, readable editorial content, compact reactions, replies, save, and moderation actions without changing their behavior.
5. Apply the same visual language to public headers, topic cards, authentication, and existing shared surfaces so the site feels coherent.
6. Preserve all current data, routes, authentication, moderation, messaging, and realtime behavior.

## Validation
- Check the home and member feed at mobile and desktop sizes.
- Verify navigation, sign-in links, topic links, feed controls, and post actions remain usable.
- Confirm no clipped text, overlapping controls, runtime errors, or build errors.
- Ensure every content page keeps complete, unique sharing metadata.

## Technical details
- Continue using the existing TanStack Start routes, Lovable Cloud data layer, shadcn controls, and semantic Tailwind v4 tokens.
- Keep responsive composition in shared components rather than duplicating page logic.
- Record the app-first social layout decision in `AGENTS.md`.
