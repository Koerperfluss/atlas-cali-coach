# Design System Documentation: Kinetic Precision

## 1. Overview & Creative North Star

### The Creative North Star: "The Kinetic Laboratory"
This design system moves away from the generic "fitness tracker" aesthetic to embrace the concept of a high-performance laboratory. It treats the human body as a precision machine and the app as its digital interface. We reject standard grid-heavy layouts in favor of **Kinetic Precision**—an editorial approach that balances the fluid movement of gymnastics with the rigid, data-driven world of sports science.

To achieve this, we utilize a "Deep Interface" philosophy: elements are not simply placed on a screen; they are suspended in a pressurized, dark environment. We break the "template" look through:
*   **Intentional Asymmetry:** Off-setting data points to create a sense of forward motion.
*   **Tonal Depth:** Replacing harsh lines with overlapping "glass" plates.
*   **High-Contrast Scale:** Using massive display typography for key metrics contrasted against microscopic, technical labels.

---

## 2. Colors & Surface Philosophy

The palette is anchored in a void-like navy-black, providing the perfect canvas for high-energy accents that signal performance and urgency.

### The Color Palette
*   **Background (`#0F141B`):** The absolute foundation. It should feel deep and immersive.
*   **Primary: Gymnastics Orange (`#FF7300` / Token: `primary_container`):** Represents kinetic energy. Use this for the primary action path and peak performance indicators.
*   **Accents:** 
    *   `readyGreen` (#00FF00): Go / System Ready / Optimal.
    *   `warningOrange` (#FFA500): Caution / Limit Reached.
    *   `failRed` (#FF0000): Critical / Failure / Stop.

### The "No-Line" Rule
Standard UI relies on 1px borders to separate content. In this system, **solid 1px borders are strictly prohibited for sectioning.** Boundaries must be defined through:
1.  **Background Shifts:** Placing a `surface-container-low` element against the `background`.
2.  **Shadow Depth:** Using soft, ambient light to lift a surface.
3.  **Glassmorphism:** Using white opacity (0.05-0.1) with a backdrop blur to create a perceived edge.

### The "Glass & Gradient" Rule
To avoid a "flat" appearance, primary buttons and hero cards should utilize subtle linear gradients—transitioning from `primary` to `primary_container`. This adds "soul" and a sense of three-dimensional hardware to the interface. Floating elements must utilize Backdrop Blur (12px–20px) to simulate high-end optics.

---

## 3. Typography: The Technical Manual

We use **Plus Jakarta Sans** (as specified in our technical tokens) to bridge the gap between humanist warmth and technical precision.

*   **Display Scales (lg/md/sm):** These are your "Hero Metrics." Use these for rep counts, weight totals, and timers. They should feel authoritative and unmissable.
*   **Headline & Title:** Used for workout names and movement categories. These should be treated with generous letter-spacing (tracking) to mimic the look of an editorial magazine header.
*   **Body & Labels:** All instructional text uses the Body scale. Labels (`label-md/sm`) should be reserved for metadata (e.g., "TEMPO," "RPE," "REST"). 

**Editorial Tip:** Use `label-sm` in uppercase with 5-10% letter-spacing for a "scientific instrument" feel when labeling charts or small data points.

---

## 4. Elevation & Depth: Tonal Layering

Depth is not a stylistic choice; it is a functional hierarchy. We achieve this through **Tonal Layering** rather than structural lines.

### The Layering Principle
Think of the UI as stacked sheets of frosted glass.
*   **Level 0 (Base):** `surface` (#0F141B).
*   **Level 1 (Sections):** `surface-container-low` for large logical groupings.
*   **Level 2 (Cards):** `surface-container-highest` for interactive elements.
*   **Level 3 (Pop-overs/Modals):** Glassmorphism (White 0.05 opacity) with a 20px blur.

### Ambient Shadows
Shadows must never be black or grey. They are "Atmospheric Shadows." Use a tinted version of the `on-surface` color with an opacity of 4–8% and a large blur (30px+). This creates a soft "glow" or "lift" rather than a dirty smudge.

### The "Ghost Border" Fallback
If accessibility demands a border, use a **Ghost Border**: the `outline-variant` token at 10-15% opacity. It should be felt, not seen.

---

## 5. Components

### Buttons: Kinetic Actuators
*   **Primary:** High-gloss `primary_container` background. High-contrast `on_primary_container` text. Use the `xl` (3rem) roundedness for a pill-shaped, ergonomic feel.
*   **Secondary:** Glassmorphism style. White 0.1 opacity background with a `backdrop-blur`.
*   **Tertiary:** Text-only, using the `primary` color for the label, used for less critical actions.

### Cards & Lists: The No-Divider Rule
Forbid the use of divider lines. To separate list items:
1.  **Vertical Space:** Use the Spacing Scale (1rem–2rem) to create clear groupings.
2.  **Tonal Alternation:** Use a slightly different surface tier for every other item if density is high.
3.  **Grouped Containers:** Wrap related items in a `surface-container-low` card with `DEFAULT` (1rem) roundedness.

### Input Fields: Minimalist Precision
Inputs should not look like boxes. Use a background of `surface-container-highest` with a bottom-heavy focus state. When an input is focused, the "Ghost Border" becomes a solid `primary` stroke to signal the "Active State" of the performance lab.

### Custom Component: The Performance Gauge
For fitness-specific progress, do not use standard bar charts. Use circular or asymmetrical "gauges" utilizing `readyGreen` and `gymnasticsOrange` gradients. These represent the "charging" of the athlete's capacity.

---

## 6. Do’s and Don’ts

### Do:
*   **Do** use extreme whitespace to allow "scientific" data to breathe.
*   **Do** use `SF Pro Rounded` (or Plus Jakarta Sans) to soften the "brutalism" of the dark background.
*   **Do** treat every screen as a piece of high-end editorial design.
*   **Do** use Glassmorphism for floating "Stopwatch" or "Current Set" overlays to maintain context of the background.

### Don't:
*   **Don't** use 1px solid borders to define boxes. It breaks the "atmospheric" immersion.
*   **Don't** use pure white (#FFFFFF) for body text; use `on_surface` (#DEE2ED) to reduce eye strain in dark environments.
*   **Don't** use generic material icons. Use thin-stroke, technical iconography that matches the "Laboratory" aesthetic.
*   **Don't** crowd the interface. If the athlete is mid-set, only the most critical kinetic data should be visible.