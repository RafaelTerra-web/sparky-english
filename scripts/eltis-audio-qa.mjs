// A high transcript score cannot override a missing report, a local cutoff,
// or a speaker mismatch carried in the canonical manifest QA record.
export function getAudioReportIssues(report, expectedSpeakers, { requirePassed = false } = {}) {
  if (!report || typeof report !== "object" || Array.isArray(report)) {
    return ["missing transcript verification report"];
  }

  const issues = [];
  if (requirePassed && report.ok !== true) issues.push("transcript verification did not pass");

  const artifacts = typeof report.omissionsOrArtifacts === "string" ? report.omissionsOrArtifacts.trim() : "";
  if (!artifacts) {
    issues.push("missing omissions/artifacts result");
  } else if (artifacts.toLowerCase() !== "none") {
    issues.push(artifacts);
  }

  if (!Number.isInteger(report.speakerCount) || report.speakerCount !== expectedSpeakers) {
    const count = Number.isInteger(report.speakerCount) ? report.speakerCount : "missing or invalid";
    issues.push(`speaker count ${count}/${expectedSpeakers}`);
  }
  return issues;
}
