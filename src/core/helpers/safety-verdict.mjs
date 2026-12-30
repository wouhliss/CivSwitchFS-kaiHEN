/**
 * A clean miss whose witnesses stayed unchanged can be a class-51 stock outside the handled
 * range. It is only a rescue when the base absorber did NOT carve the class-51 slab: if it
 * carved, chunk 0 is already the right candidate placement, and keeping that absorber open on
 * a rescue retry shifts the candidate to a later chunk where the fixed 0x670 aim cannot land.
 */
export function isStockRescueMiss(result) {
    return result?.aliasReadbackState === "original" &&
        result?.aliasReadbackMiss === "total" &&
        result?.absorberCarved === false &&
        !result?.aliasSwapTarget;
}

/** A retry is safe only after endpoint/cache retirement and every cleanup proof succeeds. */
export function canSafelyRetryAttempt(attemptState, trackingEnded, nativeMemory) {
    return Boolean(!attemptState.promotionRetained &&
        !attemptState.pidPromotionVerified &&
        !attemptState.retainedEndpointActive &&
        attemptState.endpointRetirementVerified &&
        attemptState.cacheRetirementVerified &&
        attemptState.cleanupVerified &&
        attemptState.primaryCleanupAttempted &&
        attemptState.primaryHandlesClosed &&
        attemptState.workerStateSafe && attemptState.workersQuiesced &&
        attemptState.holeAbsentVerified && attemptState.holeCleanupVerified &&
        attemptState.memoryCleanupVerified && trackingEnded && nativeMemory?.ok === true);
}

/** A normal restart requires the same clean final state, with no promotion or pending execution error. */
export function isSafeToRestartAfterFailure(attemptState, executionError) {
    return Boolean(!executionError &&
        !attemptState.promotionRetained &&
        !attemptState.pidPromotionVerified &&
        !attemptState.retainedEndpointActive &&
        attemptState.endpointRetirementVerified &&
        attemptState.cacheRetirementVerified &&
        attemptState.cleanupVerified &&
        attemptState.primaryCleanupAttempted &&
        attemptState.primaryHandlesClosed &&
        attemptState.workerStateSafe && attemptState.workersQuiesced &&
        attemptState.holeAbsentVerified && attemptState.holeCleanupVerified &&
        attemptState.memoryCleanupVerified && attemptState.nativeMemory?.ok === true);
}
