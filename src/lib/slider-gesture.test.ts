import test from 'node:test';
import assert from 'node:assert/strict';
import { clampSwipePreviewOffset, resolveSwipeDirection } from './slider-gesture.ts';

test('resolveSwipeDirection detects left swipe as next slide', () => {
  assert.equal(resolveSwipeDirection(-64, 12), 'next');
});

test('resolveSwipeDirection detects right swipe as previous slide', () => {
  assert.equal(resolveSwipeDirection(72, -10), 'prev');
});

test('resolveSwipeDirection ignores short taps and vertical page scrolls', () => {
  assert.equal(resolveSwipeDirection(-18, 2), null);
  assert.equal(resolveSwipeDirection(-45, 50), null);
  assert.equal(resolveSwipeDirection(40, -38), null);
});

test('clampSwipePreviewOffset provides damped horizontal feedback and ignores vertical drags', () => {
  assert.equal(clampSwipePreviewOffset(4, 0), 0);
  assert.equal(clampSwipePreviewOffset(-30, 45), 0);
  assert.equal(clampSwipePreviewOffset(-200, 10), -48);
  assert.equal(clampSwipePreviewOffset(200, 10), 48);
});
