export function formatCarCardTitle(car: {
  castingName?: string | null;
  make: string;
  model: string;
}) {
  const casting = car.castingName?.trim();
  if (casting) return casting;
  return `${car.make} ${car.model}`.trim();
}
