import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

const expectedPackageManager = "pnpm@10.12.1";

export default tools({
  validateWorkspaceMetadata: {
    description: "Validate the root package-manager pin and that every package manifest exposes a string name.",
    run: async () => {
      const [root, packages] = await Promise.all([
        code.read({ path: "package.json" }),
        code.searchPaths({ query: "packages/*/package.json", mode: "glob", limit: 100 }),
      ]);
      const rootManifest = JSON.parse(root.content) as Record<string, unknown>;
      const errors: string[] = [];

      if (rootManifest.packageManager !== expectedPackageManager) {
        errors.push(`package.json must pin ${expectedPackageManager}`);
      }

      for (const { logicalPath } of packages.results) {
        const manifest = JSON.parse((await code.read({ path: logicalPath })).content) as Record<string, unknown>;

        if (typeof manifest.name !== "string") {
          errors.push(`${logicalPath} must define a string name`);
        }
      }

      return {
        valid: errors.length === 0,
        errors,
        packageCount: packages.results.length,
      };
    },
  },
});
