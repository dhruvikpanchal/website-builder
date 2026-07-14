const activeGenerations = new Map();
export const startGeneration = (projectId) => {
    if (activeGenerations.has(projectId))
        return false;
    activeGenerations.set(projectId, { stopRequested: false });
    return true;
};
export const requestGenerationStop = (projectId) => {
    const state = activeGenerations.get(projectId);
    if (!state)
        return false;
    state.stopRequested = true;
    return true;
};
export const isGenerationStopRequested = (projectId) => activeGenerations.get(projectId)?.stopRequested === true;
export const isGenerationActive = (projectId) => activeGenerations.has(projectId);
export const finishGeneration = (projectId) => {
    activeGenerations.delete(projectId);
};
