// Herdfeuer – „1 Probe“, „3 Proben“: Anzahl mit passender Form (seit 1.164)
export const anz = (n, ein, viele) => `${n} ${Number(n) === 1 ? ein : viele}`;
