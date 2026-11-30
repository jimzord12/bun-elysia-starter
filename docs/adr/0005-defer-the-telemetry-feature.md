---
status: proposed
---

# Leave the OpenTelemetry feature out until its plugin updates

`@elysia/opentelemetry@2.0.0-rc.0` depends on `@opentelemetry/sdk-node ^0.200.0`. On 2026-11-30 `bun audit` reported three high-severity advisories in that dependency tree (two denial-of-service issues and a process crash in the Prometheus exporter). Telemetry was the one optional feature, so the template ships without it and adds it back as a removable feature once the plugin moves to a patched SDK. The CI audit job then starts clean.
