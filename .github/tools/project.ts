import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

interface PackageSummary {
  path: string;
  name?: string;
  version?: string;
  private?: boolean;
}

const manifestSummary = (path: string, content: string): PackageSummary => {
  const manifest = JSON.parse(content) as Record<string, unknown>;

  return {
    path,
    ...(typeof manifest.name === "string" ? { name: manifest.name } : {}),
    ...(typeof manifest.version === "string" ? { version: manifest.version } : {}),
    ...(typeof manifest.private === "boolean" ? { private: manifest.private } : {}),
  };
};

export default tools({
  discoverProject: {
    description: "Discover Zod's root manifest, pnpm workspace declaration, and workspace package manifests.",
    run: async () => {
      const [root, workspace, packages] = await Promise.all([
        code.read({ path: "package.json" }),
        code.read({ path: "pnpm-workspace.yaml" }),
        code.searchPaths({ query: "packages/*/package.json", mode: "glob", limit: 100 }),
      ]);

      return {
        root: manifestSummary("package.json", root.content),
        workspace: workspace.content,
        packages: await Promise.all(
          packages.results.map(async ({ logicalPath }) => {
            const manifest = await code.read({ path: logicalPath });
            return manifestSummary(logicalPath, manifest.content);
          }),
        ),
      };
    },
  },
});
