// src/utils/matcher.js

function scoreMatch(caregiver, client) {
  let score = 0;
  const breakdown = [];

  // 1. Specialty/needs overlap — 40 pts max
  const sharedSpecialties = caregiver.specialties.filter(s =>
    client.needs.some(n => n.toLowerCase() === s.toLowerCase())
  );
  const specialtyScore = Math.min(sharedSpecialties.length * 15, 40);
  score += specialtyScore;
  if (sharedSpecialties.length > 0) {
    breakdown.push({ factor: 'Specialty', points: specialtyScore, detail: sharedSpecialties.join(', ') });
  }

  // 2. Availability overlap — 30 pts max
  const sharedDays = caregiver.availability.filter(d => client.preferredDays.includes(d));
  const availScore = Math.min(sharedDays.length * 7, 30);
  score += availScore;
  if (sharedDays.length > 0) {
    breakdown.push({ factor: 'Availability', points: availScore, detail: sharedDays.join(', ') });
  }

  // 3. Location — 15 pts
  const cgCity = caregiver.location.split(',')[0].trim().toLowerCase();
  const clCity = client.location.split(',')[0].trim().toLowerCase();
  if (cgCity === clCity) {
    score += 15;
    breakdown.push({ factor: 'Same City', points: 15, detail: caregiver.location });
  } else {
    const cgState = caregiver.location.split(',')[1]?.trim();
    const clState = client.location.split(',')[1]?.trim();
    if (cgState && clState && cgState === clState) {
      score += 7;
      breakdown.push({ factor: 'Nearby', points: 7, detail: 'Same region' });
    }
  }

  // 4. Language overlap — 10 pts
  const sharedLangs = caregiver.languages.filter(l => client.languages.includes(l));
  if (sharedLangs.length > 0) {
    score += 10;
    breakdown.push({ factor: 'Language', points: 10, detail: sharedLangs.join(', ') });
  }

  // 5. Experience bonus — 5 pts max
  const expBonus = Math.min(Math.floor(caregiver.experience / 2), 5);
  if (expBonus > 0) {
    score += expBonus;
    breakdown.push({ factor: 'Experience', points: expBonus, detail: `${caregiver.experience} years` });
  }

  const percentage = Math.min(Math.round((score / 100) * 100), 100);
  return { caregiver, score, percentage, breakdown, sharedDays, sharedSpecialties };
}

function matchCaregiversForClient(client, caregivers) {
  return caregivers
    .map(cg => scoreMatch(cg, client))
    .filter(m => m.score > 0)
    .sort((a, b) => b.score - a.score);
}

module.exports = { matchCaregiversForClient, scoreMatch };
