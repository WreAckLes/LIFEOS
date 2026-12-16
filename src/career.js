export function matchScore(userSkills, requiredSkills) {
  if (!requiredSkills?.length) return 0;
  const skills = new Set(userSkills.map((skill) => skill.toLocaleLowerCase()));
  const matches = requiredSkills.filter((skill) => skills.has(skill.toLocaleLowerCase())).length;
  return Math.round((matches / requiredSkills.length) * 100);
}

export function filterOpportunities(opportunities, { query = '', type = 'All types' } = {}) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return opportunities.filter((opportunity) => {
    const matchesType = type === 'All types' || opportunity.ty === type;
    const searchable = [
      opportunity.t,
      opportunity.o,
      opportunity.lo,
      ...(opportunity.s || []),
    ].join(' ').toLocaleLowerCase();
    return matchesType && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
}

export function nextStepFor(status) {
  const steps = {
    Interested: 'Review the requirements and decide whether to apply.',
    Preparing: 'Tailor your CV and gather the required documents.',
    Applied: 'Record your follow-up date and prepare for a response.',
    Interviewing: 'Prepare examples that demonstrate your strongest skills.',
    Offered: 'Review the offer details and plan your next move.',
    Rejected: 'Capture one learning and continue with the next opportunity.',
    Withdrawn: 'Add a short note about why you withdrew, if useful.',
  };
  return steps[status] || steps.Interested;
}
