// Do not let a high global transcript score override a local cutoff or omission.
export function hasCleanAudioReport(report) {
  return typeof report?.omissionsOrArtifacts === "string" &&
    report.omissionsOrArtifacts.trim().toLowerCase() === "none";
}
