import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
} from './youtube.ts';

test('extractYouTubeId parses watch, youtu.be, shorts, embed, and raw 11-char IDs', () => {
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ?t=12'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtube.com/shorts/aqz-KE-bpKQ'), 'aqz-KE-bpKQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/embed/aqz-KE-bpKQ'), 'aqz-KE-bpKQ');
  assert.equal(extractYouTubeId('aqz-KE-bpKQ'), 'aqz-KE-bpKQ');
});

test('extractYouTubeId rejects invalid or non-YouTube URLs', () => {
  assert.equal(extractYouTubeId(''), null);
  assert.equal(extractYouTubeId('https://vimeo.com/123456'), null);
  assert.equal(extractYouTubeId('javascript:alert(1)'), null);
});

test('getYouTubeThumbnailUrl and getYouTubeEmbedUrl build privacy-enhanced URLs', () => {
  assert.equal(
    getYouTubeThumbnailUrl('aqz-KE-bpKQ'),
    'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg'
  );
  assert.equal(
    getYouTubeEmbedUrl('aqz-KE-bpKQ'),
    'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?autoplay=1&rel=0'
  );
});
