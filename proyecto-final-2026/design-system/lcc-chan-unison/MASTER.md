# LCC-chan UNISON — Studio Design System (`MASTER.md`)

> **Aesthetic Direction:** **Architectural Technical Forum & Academic Ledger**
> **Reference Benchmarks:** GitHub Discussions, Lobste.rs, Linear, Discourse Technical Edition, Vercel Community.
> **Core Principle (`frontend-design` + `ui-ux-pro-max`):** Reject the "AI SaaS-card kit" (heavy drop shadows, floating neon blobs, generic marketing hero cartoons, over-rounded 28px bubbles). Instead, use **1px structural hairline architecture**, **matte surface hierarchy**, **left-aligned thread vote spines**, **75ch editorial reading measure**, and **tabular monospace telemetry**.

---

## 1. Visual Architecture & Restraint Rules

1. **Structural Hairlines Over Heavy Shadows:**
   - Surfaces separate via crisp `1px solid var(--border-color)` rules and subtle background luminance steps (`--bg-body` → `--bg-surface` → `--bg-surface-elevated`), not muddy `50px` drop shadows.
   - Shadows (`--shadow-sm`, `--shadow-md`) are restrained to `0 1px 2px rgba(0, 0, 0, 0.14)` for cards, reserving deeper elevation (`--shadow-lg`) strictly for floating modals, command palettes, and dropdown menus.
2. **Authentic Forum Masthead (No SaaS Marketing Hero):**
   - Opens directly with the **LCC-chan Academic Forum Masthead & Live Board Ledger**: institutional identity (`UNISON • Licenciatura en Ciencias de la Computación`), live API status indicator, quick-jump community board matrix, and a 4-cell tabular telemetry ledger.
3. **Thread Card Anatomy with Dedicated Left Vote Spine:**
   - Each post card features a dedicated left vote column (`.post-vote-spine`) separated by a `1px` vertical rule on desktop, displaying the upvote chevron, net tabular score (`JetBrains Mono`), downvote chevron, and approval percentage.
   - Inside the main thread column, the API contract order is strictly enforced:
     1. **Metadata Bar:** `r/subforo` + `u/autor` (with 1-click profile & hover card) + relative time + reading estimate + single domain tag + `#0042` thread ID.
     2. **1° `title`:** `Space Grotesk` (`600`), max `72ch`, with visited-thread dimming (`.post-is-viewed`).
     3. **2° `content`:** `DM Sans` / `Inter` body with `< 78ch` line length and syntax-highlighted code blocks.
     4. **3° `imageUrl`:** Framed media stage with `1px` border, `onError` fallback, and 1-click lightbox.
     5. **Thread Footer Bar:** Comment counter, bookmark toggle, share permalink, and exact date.
4. **Three Purpose-Built Forum Views:**
   - **`Hilos` (`reddit`):** Full forum thread cards with left vote spine and media stage.
   - **`Mosaico` (`bento`):** 2-column asymmetric architectural grid where the lead or media thread spans full width (`grid-column: 1 / -1`).
   - **`Índice` (`compact`):** High-density technical ledger (inspired by Lobste.rs / GitHub Issues) with `1px` row dividers for rapid scanning.
