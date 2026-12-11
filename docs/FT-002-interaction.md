# FT-002 · Progressive browser interactions

Version 1.0 · READY

**Objective.** Hydrate or mount the app, reveal content on scroll, report scroll progress and support theme choice with a conditional View Transition. Browser features are optional enhancements. File ownership is defined in [architecture](architecture.md#paths-and-ownership).

## Entry and bootstrap

`src/main.tsx` imports default App, marks `document.documentElement` with the `js` class and renders a React StrictMode tree. The HTML template links the stylesheet. If `#root` already contains a child element, call `hydrateRoot`. Otherwise create and render a new root. Missing root is a template integration error and should produce a clear error. Preserve the prerendered React tree through module initialization.

`public/theme-init.js` is a small classic script. On execution, attempt to read `lifecycle-theme` from `window.localStorage` inside `try/catch`. Assign the validated value to `document.documentElement.dataset.theme`. When storage throws, the key is missing, or the value is invalid, let the default media-query palette apply. This script only handles the theme.

## Hooks

- [FN-001](FN-001-interaction-contracts.md#fn-001--visibility-reveal) specifies export `useReveal(): void`, used once by App.
- [FN-002](FN-001-interaction-contracts.md#fn-002--scroll-progress) specifies export `useScrollProgress(): number`, used by ProgressBar.
- [FN-003](FN-001-interaction-contracts.md#fn-003--theme-choice-and-view-transition) specifies export `useTheme(): ThemeControls`, used by ThemeToggle.

## Acceptance

1. Development and production content persist through hydration without console hydration errors. An empty root defensively falls back to client mount. Bootstrap takes effect before the application module.
2. First exposure reveals the applicable elements once. Reduced motion and missing observer support keep text visible. Scroll progress updates smoothly as the page position changes.
3. Theme initializes from system or valid storage, toggles by pointer and keyboard, remains usable when storage is denied, and has an instant path for unsupported engines and motion preference.
4. [TC-001](TC-001-validation.md) verifies all scenarios and the [reference examples](examples/portfolio-patterns.md) illustrate approved patterns.
