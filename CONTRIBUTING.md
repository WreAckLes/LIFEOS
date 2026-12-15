# Contributing to LIFEOS

LIFEOS is an early prototype with a separate intended product direction. Keep implementation claims and product proposals distinct.

## Before opening a change

- Read the [README](README.md), [current architecture](docs/architecture/current-state.md), and [product direction](docs/product-direction.md).
- Inspect the existing code and discuss changes that depend on the unavailable Claude artifact or alter product scope before implementing them.
- Use a focused branch and pull request. Describe the affected module, behavior, and whether it is implemented, sample-only, or proposed.

## Validation

The current default branch has no `src/main.js`, and `package.json` defines no build or test scripts. Do not claim tests pass until a runnable entry point and actual checks are available. For documentation-only changes, check links and Mermaid fences and state what was not verified.

## Data and dependencies

- Do not commit credentials, real user data, or production secrets.
- Treat localStorage and sample records as prototype-only.
- Do not add a backend, authentication provider, external data source, or dependency without describing the need and reviewing privacy/security implications.
