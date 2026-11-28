export type SwipeDirection = 'next' | 'prev' | null;

export function resolveSwipeDirection(
  dx: number,
  dy: number,
  minDistance = 36
): SwipeDirection {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);

  if (absX < minDistance) {
    return null;
  }

  // Require horizontal intention so vertical page scrolling never triggers a slide change
  if (absX <= absY * 1.15) {
    return null;
  }

  return dx < 0 ? 'next' : 'prev';
}

export function clampSwipePreviewOffset(
  dx: number,
  dy: number,
  maxOffset = 48
): number {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);

  if (absX < 8 || absX <= absY) {
    return 0;
  }

  const damped = dx * 0.42;
  if (damped > maxOffset) return maxOffset;
  if (damped < -maxOffset) return -maxOffset;
  return Math.round(damped * 10) / 10;
}
