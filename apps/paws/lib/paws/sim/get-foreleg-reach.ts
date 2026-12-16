export const UPPER_FORELEG = 44;
export const LOWER_FORELEG = 50;

export function getForelegReach(height: number) {
  return Math.sqrt(
    Math.max(0, (UPPER_FORELEG + LOWER_FORELEG) ** 2 - height ** 2)
  );
}
