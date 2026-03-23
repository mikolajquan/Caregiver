// src/utils/matcher.js
function scoreMatch(caregiver, client) {
  let score = 0;
  const breakdown = [];

  const sharedSpecialties = caregiver.specialties.filter(s =>
    client.needs.some(n => n.toLowerCase() === s.toLowerCase())
  );
  const specialtyScore = Math.min(sharedSpecialties.length * 15, 40);
  score += specialtyScore;
  if (sharedSpecialties.length)
    breakdown.push({ factor: 'Specialty', points: specialtyScore, detail: sharedSpecialties.join(', ') });

  const sharedDays = caregiver.availability.filter(d => client.preferredDays.includes(d));
  const availScore = Math.min(sharedDays.length * 7, 30);
  score += availScore;
  if (sharedDays.length)
    breakdown.push({ factor: 'Availability', points: availScore, detail: sharedDays.join(', ') });

  const cgCity = caregiver.location.split(',')[0].trim().toLowerCase();
  const clCity = client.location.split(',')[0].trim().toLowerCase();
  if (cgCity === clCity) {
    score += 15;
    breakdown.push({ factor: 'Same City', points: 15, detail: caregiver.location });
  } else {
    const [, cgState] = caregiver.location.split(',');
    const [, clState] = client.location.split(',');
    if (cgState && clState && cgState.trim() === clState.trim()) {
      score += 7;
      breakdown.push({ factor: 'Nearby', points: 7, detail: 'Same region' });
    }
  }

  const sharedLangs = caregiver.languages.filter(l => client.languages.includes(l));
  if (sharedLangs.length) {
    score += 10;
    breakdown.push({ factor: 'Language', points: 10, detail: sharedLangs.join(', ') });
  }

  const expBonus = Math.min(Math.floor(caregiver.experience / 2), 5);
  if (expBonus) breakdown.push({ factor: 'Experience', points: expBonus, detail: `${caregiver.experience} yrs` });
  score += expBonus;

  return {
    caregiver, score,
    percentage: Math.min(Math.round((score / 100) * 100), 100),
    breakdown, sharedDays, sharedSpecialties
  };
}

function matchCaregiversForClient(client, caregivers) {
  return caregivers
    .map(cg => scoreMatch(cg, client))
    .filter(m => m.score > 0)
    .sort((a, b) => b.score - a.score);
}

module.exports = { matchCaregiversForClient };
