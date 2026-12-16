# Security Policy

## Scope and Data Notice

This repository is a demonstration prototype using **simulated ULPIN identifiers** and **fabricated ownership/transaction records** derived from public OpenStreetMap building geometry. No real DILRMP cadastral data, Aadhaar numbers, or personal PII are stored or processed (`owner_aadhaar_ref` values are masked synthetic strings).

## Supported Versions

Only the latest commit on the `main` branch is actively maintained.

## Reporting a Vulnerability

If you discover a security issue (for example, path traversal, dependency vulnerability, or unexpected data exposure), please do **not** open a public issue with exploit details.

Instead:
- Open a private GitHub Security Advisory on the repository if enabled, or contact the repository maintainer directly via GitHub (`@husain-saifee`).
- Include reproduction steps, affected file paths, and potential impact.

Reports are reviewed as promptly as possible, and fixes are validated with automated regression tests before release.
