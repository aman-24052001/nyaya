# Nyaya — App

Single-page React application for Nyaya, the AI legal assistant for India.

## Architecture

This is a true SPA: one persistent shell (sidebar + content area) with client-side routing via React Router. Nothing does a full page reload. Two interaction patterns layer on top of the shell:

- **Modals** (centered overlay) — for short, blocking tasks. Currently: sign in / sign up.
- **Side panels** (slide in from the right) — for content-rich, contextual views. Currently: viewing a document's full text and status from anywhere in the app.

## Pages (routes)

| Route | Page | Purpose |
|---|---|---|
| `/` | Dashboard | Hub after landing — quick-start intents, recent matters |
| `/chat` | Chat | Intake/triage conversation that classifies the legal issue into one of 8 domains |
| `/drafting` | Drafting Workspace | Split pane: refinement chat (left) + live document preview (right) |
| `/documents` | My Documents | Filterable list of all drafts, with status tracking |

The flow: **Dashboard → Chat (classify) → Drafting (build) → My Documents (track)**. Chat hands off to Drafting once a domain is classified; Drafting hands off to My Documents on "Review & send" (review-before-send, nothing auto-submitted, per the product's liability posture).

## Structure

```
src/
  main.jsx, App.jsx          — entry + router
  styles/                    — design tokens + global resets
  components/
    shell/                   — Sidebar, TopBar, AppShell (persistent frame)
    modals/                  — Modal shell + AuthModal
    panels/                  — SidePanel shell + DocumentPanel
    common/                  — small shared components (StatusBadge)
  pages/                     — the four routed views
  context/                   — AuthContext (mock), PanelContext (global side-panel control)
  data/                      — mock document/domain data standing in for a backend
```

## Status

Frontend only, no backend yet. Auth and documents are in-memory mocks — shaped so real API calls can replace them without changing consuming components.

## Run locally

```
npm install
npm run dev
```
