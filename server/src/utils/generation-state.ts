const activeGenerations = new Map<string, { stopRequested: boolean }>();

export const startGeneration = (projectId: string) => {
  if (activeGenerations.has(projectId)) return false;
  activeGenerations.set(projectId, { stopRequested: false });
  return true;
};

export const requestGenerationStop = (projectId: string) => {
  const state = activeGenerations.get(projectId);
  if (!state) return false;
  state.stopRequested = true;
  return true;
};

export const isGenerationStopRequested = (projectId: string) =>
  activeGenerations.get(projectId)?.stopRequested === true;

export const isGenerationActive = (projectId: string) => activeGenerations.has(projectId);

export const finishGeneration = (projectId: string) => {
  activeGenerations.delete(projectId);
};

