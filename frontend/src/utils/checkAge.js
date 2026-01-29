export function checkAge(participant, event) {
  if (!participant || !event) return false;

  const birthYear = Number(participant.birthYear);
  if (!birthYear) return false;

  const competitionYear = event.year || new Date().getFullYear();
  const age = competitionYear - birthYear;

  const allowedAge = event.rulesetData?.allowed_age;
  if (!allowedAge) return true;

  const hasMin = typeof allowedAge.min === 'number';
  const hasMax = typeof allowedAge.max === 'number';

  if (hasMin && age < allowedAge.min) return false;
  if (hasMax && age > allowedAge.max) return false;

  return true;
}
