export type ExactPathSearchInput = {
  query: string;
  mode: "exact";
  limit: 2;
};

export type ExactPathSearchResponse = {
  results: Array<{
    moduleId: string;
    logicalPath?: string;
  }>;
  metadata: {
    incomplete: boolean;
    budget: {
      truncated: boolean;
    };
  };
};

export type SearchPaths = (input: ExactPathSearchInput) => Promise<ExactPathSearchResponse>;

export async function resolveModuleIds(paths: string[], searchPaths: SearchPaths): Promise<string[]> {
  const moduleIds = await Promise.all(
    paths.map(async (path) => {
      const result = await searchPaths({
        query: path,
        mode: "exact",
        limit: 2,
      });
      if (result.metadata.incomplete || result.metadata.budget.truncated) {
        throw new Error(`Hosted path resolution was incomplete for ${path}.`);
      }
      const matches = result.results.filter((module) => module.logicalPath === path);
      if (matches.length !== 1) {
        throw new Error(`Expected exactly one hosted module for ${path}; found ${matches.length}.`);
      }
      const moduleId = matches[0]?.moduleId;
      if (!moduleId) {
        throw new Error(`Hosted module for ${path} did not include an ID.`);
      }
      return moduleId;
    })
  );

  if (new Set(moduleIds).size !== paths.length) {
    throw new Error("Focused Vitest paths did not resolve to distinct hosted modules.");
  }
  return moduleIds;
}

export function focusedVitestRequest(moduleIds: string[]) {
  return {
    selector: {
      moduleIds,
    },
  };
}
