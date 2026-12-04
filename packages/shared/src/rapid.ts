// Rapid drying: the faster drying in Preparation, set for a whole job order (SGSI team, follow-up C1, Dec 4, 2026; Rapid_Drying_Plan.md,
// spec D-54). It is not a standard: methods, r and R, and Net CV follow the job order's standard. It needs Sample preparation (the PREP
// parameter): choosing Rapid selects it, and removing it turns Rapid off (decision RD-2). The database holds the same rule
// (job_orders_rapid_needs_prep).

/** Rapid is allowed when the parameters include Sample preparation. */
export const canRapid = (paramIds: readonly string[], prepId: string | undefined): boolean => !!prepId && paramIds.includes(prepId);

/** The parameters once Rapid is turned on: Sample preparation added when it is missing. */
export const withRapid = (paramIds: readonly string[], prepId: string | undefined): string[] =>
  !prepId || paramIds.includes(prepId) ? [...paramIds] : [...paramIds, prepId];

/** Rapid after the parameters changed: it stays on only while Sample preparation is still chosen. */
export const withoutPrep = (paramIds: readonly string[], prepId: string | undefined, rapid: boolean): boolean => rapid && canRapid(paramIds, prepId);
