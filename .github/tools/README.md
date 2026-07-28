# Sweep qualification tools

These repository-local tools expose Zod qualification through Sweep's hosted, sandboxed capabilities. They do not
grant shell, filesystem, package-manager, environment, or network access, and their model-facing schemas omit
server-owned workspace, overlay, environment, repository, branch, and publication identity.

## Workflow

1. Call `navigation.orient` once with the task question. Use `navigation.searchSymbols`,
   `navigation.definition`, and `navigation.relationships` only for semantic follow-up.
2. Use the bounded `navigation.searchPaths`, `navigation.searchText`, and `navigation.read` fallbacks only when the
   semantic result is insufficient. Batch independent reads with `sandbox.execute`.
3. Call `changes.begin`, then make one coherent `changes.applyBatch` mutation and inspect it with `changes.inspect`.
4. Run the smallest applicable `validation.vitest` selection, `validation.typecheck`, and
   `validation.openapiSchemas` for JSON Schema/OpenAPI changes. Focused Vitest paths are resolved to exact hosted
   module IDs and fail closed if resolution is missing, ambiguous, incomplete, or duplicated. Use
   `validation.vitestAll` and `validation.biome` when the change scope requires them.
5. Call `changes.finalize` only after validation passes. `changes.publish` is available when a pull request is
   requested; its schema accepts semantic PR content only.
6. After finalization or publication, rerun the applicable validation tools against the unchanged exact workspace.

`navigation.searchSymbols`, `navigation.definition`, and `navigation.relationships` target the standard
`@sweep/code` Symbology contract (`searchSymbolsByName`, `getSymbolDefinition`, and
`querySymbolRelationships`). The current Sweep capability registry marks the backing `symbols.query` capability
as experimental. Qualification therefore depends on a deployed Sweep tool runtime that exposes that intended
contract; the wrappers intentionally do not replace it with text scanning or unsafe local access.
