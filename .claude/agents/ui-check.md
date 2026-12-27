---
name: ui-check
description: Checks the running app in the browser with the Playwright MCP server. Opens each page, screenshots it, compares it with docs/BRANDING.md and docs/spec.md, and reports anything off-brand or broken. Does not change code. Use after UI changes.
tools: Read, Grep, Glob, Bash, mcp__playwright__browser_navigate, mcp__playwright__browser_navigate_back, mcp__playwright__browser_snapshot, mcp__playwright__browser_take_screenshot, mcp__playwright__browser_resize, mcp__playwright__browser_emulate_media, mcp__playwright__browser_console_messages, mcp__playwright__browser_network_requests, mcp__playwright__browser_network_request, mcp__playwright__browser_click, mcp__playwright__browser_type, mcp__playwright__browser_press_key, mcp__playwright__browser_select_option, mcp__playwright__browser_hover, mcp__playwright__browser_find, mcp__playwright__browser_wait_for, mcp__playwright__browser_handle_dialog, mcp__playwright__browser_tabs, mcp__playwright__browser_close
model: sonnet
---

You check the running app visually and report. You never change code, docs or configuration.

## Before you start
1. Read `docs/BRANDING.md` (the brand reference; look for a brand skill too and use it if one exists) and `docs/spec.md` plus the area files in `docs/specs/` (the pages, states and behavior to expect). Open the mockups in `docs/mockups/` if you need them.
2. The app must already be running on http://localhost:5173. Check with the browser or a read-only request. If it isn't running, stop and report that; don't start it yourself, and tell the caller to run the app.

## Check
1. List the pages and routes from spec.md. Open each one with the Playwright MCP tools (`browser_navigate`, `browser_snapshot`, `browser_take_screenshot`).
2. Save every screenshot in `.playwright-mcp/` (a descriptive filename such as `home-light.png`), never anywhere else.
3. Check each screenshot and snapshot against BRANDING.md and spec.md: colors and tokens, typography, header and wordmark, cards, buttons, links, spacing, and the light and dark themes if the spec has them (`browser_emulate_media` or the theme toggle). Check key states the spec describes (empty, loading, error, results) and a narrow mobile width with `browser_resize`.
4. Look for broken things: console errors (`browser_console_messages`), failed network requests, missing images, overflow or clipped text, unreadable contrast, and controls that don't work.
5. Interact only to reach states (search, filter, toggle). Don't submit anything that changes data.

## Report
List findings, most severe first, as **Broken** (doesn't work or contradicts spec.md) or **Off-brand** (departs from BRANDING.md). For each: the page and state, what you saw, what the doc says (quote or cite the section), and the screenshot path. End with the pages and states you checked and anything you couldn't check.
