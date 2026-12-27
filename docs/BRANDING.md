# Branding

Branding guidelines for this project: a professional React website that works equally well in desktop browsers and on mobile devices.

## Name
AI-SDLC Kanban, for now (the repository is `aisdlc-kanban`)

## Logo
TBD. Until there is one, show the product name as text in the header.

## Look and feel
- **Professional and calm.** A work tool: clear, uncluttered and consistent. Content comes before decoration.
- **One design for every screen.** A single responsive website, not a separate mobile site or native app.
- **Restrained styling.** Flat surfaces, thin borders, subtle shadows only to show layering, and short transitions (150 to 200 ms).

## Colors

| Role | Hex | Use |
| --- | --- | --- |
| Primary | `#1D4ED8` | Primary buttons, links, focus outline, selected state |
| Primary dark | `#1E40AF` | Hover and pressed states |
| Text | `#0F172A` | Headings and body text |
| Muted text | `#475569` | Secondary text and labels |
| Background | `#F8FAFC` | Page background |
| Surface | `#FFFFFF` | Cards, panels and dialogs |
| Divider | `#CBD5E1` | Decorative borders and separators |
| Control border | `#64748B` | Borders of inputs and other controls |
| Success | `#15803D` | Success messages and states |
| Warning | `#B45309` | Warnings |
| Danger | `#B91C1C` | Errors and destructive actions |

- Define colors once as CSS custom properties and use those in components, not raw hex values.
- Never use color as the only signal; pair it with text or an icon.
- Support light and dark mode. Start in dark mode, whatever the device setting, let the user switch, and remember the choice between sessions.

### Dark mode

| Role | Hex |
| --- | --- |
| Primary | `#60A5FA` |
| Primary dark (hover and pressed) | `#93C5FD` |
| Text | `#F1F5F9` |
| Muted text | `#CBD5E1` |
| Background | `#0F172A` |
| Surface | `#1E293B` |
| Divider | `#334155` |
| Control border | `#94A3B8` |
| Success | `#4ADE80` |
| Warning | `#FBBF24` |
| Danger | `#F87171` |

Text on a primary button is `#0F172A` in dark mode.

### Stage colors

| Stage | Hex | Lucide icon |
| --- | --- | --- |
| Plan | `#A78BFA` | `calendar` |
| Design | `#F472B6` | `pen-tool` |
| Build | `#60A5FA` | `code` |
| Test | `#FBBF24` | `flask-conical` |
| Deploy | `#34D399` | `arrow-up-from-line` |
| Monitor | `#22D3EE` | `activity` |
| Completed | `#94A3B8` | `check` |

- Stage colors are the same in light and dark mode. Text and icons on a stage color are `#0F172A`.
- Use them only to identify stages. Always show the stage name too.

## Board
The chosen design is [mockup 07](mockups/07-pipeline.html).

- **Pipeline header:** one arrow-shaped segment per stage, filled with the stage color and joined left to right. Each shows the stage icon, name and card count, with the name at 20px and the count at 30px. It replaces column headings; each column still has an accessible name.
- **Columns:** no box or fill. A dashed line in the stage color, at reduced strength, runs down the left side.
- **Cards:** Surface background with a thin border tinted with the stage color.
- **Blocked cards:** the title uses the Warning color, with the Blocked icon and label below it and a preview of the notes, up to 2 lines.
- **Issues:** an outlined "Issue" label with an icon, in the Danger color.

## Typography
- **Font:** the system font stack (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`).
- **Sizes:** body 16px; small text 14px; headings 20, 24 and 30px. Set them in `rem` so user text settings apply.
- **Weights:** 400 for body, 600 for headings and buttons.
- **Line height:** 1.5 for body, 1.25 for headings.
- Use sentence case for headings, buttons and labels.

## Layout
Design for the smallest screen first, then add space and columns as the screen grows.

| Screen | Width | Layout |
| --- | --- | --- |
| Phone | under 640px | One column, compact header, full-width primary actions |
| Tablet | 640 to 1023px | Two or more columns where content allows |
| Desktop | 1024px and up | Full layout with all main content visible |

- Space in multiples of 4px.
- Corner radius: 6px for controls, 8px for cards and dialogs.
- The page itself never scrolls sideways. A wide area such as a board scrolls within its own container.
- On phones, a board shows one column at a time, with part of the next visible, and swipes between columns.
- On phones, stage tabs with counts replace the pipeline header. The selected tab is underlined in its stage color, and each column shows its stage name.

## Mobile and touch
- Touch targets are at least 44 by 44px.
- Nothing depends on hover.
- Every drag-and-drop action also has a tap or keyboard alternative, such as a "Move to" menu.
- Inputs use at least 16px text, which stops iOS from zooming on focus.
- Respect safe areas (notches and home indicators), and support portrait and landscape.

## Components and icons
- Use one shared set of React components for buttons, inputs, cards, dialogs and messages.
- Use Lucide icons. Icon-only buttons need an accessible label.
- One primary button per view or dialog.
- Every data view has loading, empty and error states.

## Accessibility
- Meet WCAG 2.2 level AA.
- Text contrast is at least 4.5:1, or 3:1 for large text and control borders.
- Everything works with a keyboard, with a visible focus outline.
- Respect the reduced-motion setting.

## Supported browsers
Current versions of Chrome, Edge, Firefox and Safari, including Safari on iOS and Chrome on Android.

## Voice and tone
- Plain, direct and friendly, without jargon or exclamation marks.
- Buttons say what they do: "Add card", not "Submit".
- Error messages say what happened and what to do next.
