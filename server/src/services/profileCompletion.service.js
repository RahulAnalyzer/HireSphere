// Weighted profile completeness (0-100)
export function computeCompletion(p) {
  const checks = [
    [p.headline, 10], [p.bio, 10], [p.phone, 5], [p.location, 5], [p.avatar, 5],
    [p.education?.length, 15], [p.experience?.length, 10],
    [p.skills?.length, 15], [p.resume?.url, 20], [p.links?.linkedin || p.links?.github, 5],
  ];
  return checks.reduce((sum, [ok, w]) => sum + (ok ? w : 0), 0);
}
