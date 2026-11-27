# Portfolio Design Guidelines

The approved visual direction follows the dark and light reference boards supplied by the owner. Preserve the existing content, routes, CMS workflows, and responsive layout while applying this theme.

## Typography

- Use Geist for headings, body copy, navigation, and form text.
- Use JetBrains Mono for technical labels, code, and small metadata.
- Keep the base size at 16px; use existing responsive heading sizes.

## Dark theme

- Canvas: `#08121B`; raised surfaces: `#122231`; controls: `#1B2D3D`.
- Primary: `#38BDF8`; secondary: `#3B82F6`; success/tertiary green: `#10B981` (use brighter `#34D399` for readable status text).
- Headlines: `#D4E3F7`; body text: `#A7B8C9`; neutral palette anchor: `#94A3B8`.
- Primary buttons use dark ink (`#082032`) on cyan.

## Light theme

- Light mode is the default on initial load; visitors can switch to dark mode.
- Canvas: `#CFDDF3`; raised surfaces: `#E5EEFF`; controls: `#DCE8FC`.
- Primary: `#2563EB`; secondary: `#0F172A`; tertiary: `#38BDF8`.
- Headlines: `#0F172A`; body text: `#475569`; neutral palette anchor: `#64748B`.
- Primary buttons use white on royal blue. Small blue text uses `--primary-text` (`#1D4ED8`), teal text uses `#036985`, and success text uses `#066044` to retain contrast on the pale-blue canvas.

## Components and interaction

- Theme tokens live in `frontend/src/styles/theme.css`; consume semantic Tailwind utilities such as `bg-card`, `text-primary`, and `border-border`.
- Prefer flat slate or pale-blue surfaces, subtle borders, restrained shadows, and rounded corners. Avoid purple brand gradients, glowing panels, and decorative color blobs.
- Use a solid primary fill for main actions, muted or outlined treatments for secondary actions, and green for positive status.
- Inputs and native select options must use the current theme's surface and text colors.
- Preserve visible keyboard focus, readable contrast in both themes, and reduced-motion preferences.
- Keep the full interactive portfolio architecture on `/architecture`; the homepage contains only a compact exploration link. Project-specific diagrams remain in their case studies.
- Check desktop and mobile layouts in both modes after changing shared tokens.

## Loading screen

- Use the Request Journey design: Browser → API → Database → UI, with compact circular nodes (48px on mobile, 56px on desktop), outline icons, centered thin connectors, and a small traveling signal in the current theme's primary color.
- Move the signal toward Database while data is pending, illuminating reached circles and filling their connectors. UI stays incomplete until the portfolio fetch succeeds.
- On fetch success, finish the remaining journey to UI over 900ms, brighten UI, show “Ready”, then fade out before displaying the fetched content. Keep the same loader mounted during this completion; do not reset or loop it.
- Show “Loading portfolio…” as an accessible status. The node animation is illustrative, not a report of completed backend stages.
- Fetch content immediately. The approved completion animation adds up to 1.5 seconds after fetch success, including the UI highlight and fade; do not add further delays or fake percentages. Fetch errors bypass completion.
- The owner explicitly requested the small traveling-circle animation to run automatically without Play/Pause controls. Under reduced motion, remove glow and transition effects; do not introduce scaling or large movements.
- `/loading-preview` simulates a fetch completion after 3.2 seconds, finishes the journey to UI, and opens the portfolio for inspection.
