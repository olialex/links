<script lang="ts">
  import { clampSwipePreviewOffset, resolveSwipeDirection } from '../../lib/slider-gesture';

  export interface OptimizedSlide {
    id: string;
    src: string;
    width: number;
    height: number;
    alt: string;
    caption?: string;
  }

  interface Props {
    title: string;
    aspectRatio: '3:4' | '1:1';
    colSpan: 1 | 2 | 3 | 4;
    rowSpan: 1 | 2;
    accent: string;
    buttonLabel: string;
    buttonHref: string;
    slides: OptimizedSlide[];
  }

  let {
    title,
    aspectRatio,
    colSpan,
    rowSpan,
    accent,
    buttonLabel,
    buttonHref,
    slides,
  }: Props = $props();

  let activeIndex = $state(0);
  let dragOffsetX = $state(0);
  let isDragging = $state(false);

  let gestureActive = false;
  let gestureSource: 'touch' | 'pointer' | null = null;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;

  const safeCount = $derived(slides.length);
  const currentSlide = $derived(slides[activeIndex] ?? slides[0]);
  const isExternal = $derived(
    buttonHref.startsWith('http://') || buttonHref.startsWith('https://')
  );

  function prevSlide() {
    if (safeCount <= 1) return;
    activeIndex = (activeIndex - 1 + safeCount) % safeCount;
  }

  function nextSlide() {
    if (safeCount <= 1) return;
    activeIndex = (activeIndex + 1) % safeCount;
  }

  function goToSlide(idx: number) {
    activeIndex = idx;
  }

  function isInteractiveTarget(target: EventTarget | null): boolean {
    return target instanceof Element && Boolean(target.closest('button, a'));
  }

  function beginGesture(x: number, y: number, source: 'touch' | 'pointer', target: EventTarget | null) {
    if (safeCount <= 1 || gestureActive || isInteractiveTarget(target)) return;
    gestureActive = true;
    gestureSource = source;
    startX = x;
    startY = y;
    lastX = x;
    lastY = y;
    isDragging = true;
    dragOffsetX = 0;
  }

  function moveGesture(x: number, y: number, source: 'touch' | 'pointer') {
    if (!gestureActive || gestureSource !== source) return;
    lastX = x;
    lastY = y;
    dragOffsetX = clampSwipePreviewOffset(x - startX, y - startY);
  }

  function endGesture(x: number, y: number, source: 'touch' | 'pointer') {
    if (!gestureActive || gestureSource !== source) return;
    const dx = x - startX;
    const dy = y - startY;
    resetGesture();

    const direction = resolveSwipeDirection(dx, dy);
    if (direction === 'next') {
      nextSlide();
    } else if (direction === 'prev') {
      prevSlide();
    }
  }

  function resetGesture() {
    gestureActive = false;
    gestureSource = null;
    isDragging = false;
    dragOffsetX = 0;
  }

  function handleTouchStart(event: TouchEvent) {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    beginGesture(touch.clientX, touch.clientY, 'touch', event.target);
  }

  function handleTouchMove(event: TouchEvent) {
    if (!gestureActive || gestureSource !== 'touch' || event.touches.length !== 1) return;
    const touch = event.touches[0];
    moveGesture(touch.clientX, touch.clientY, 'touch');
  }

  function handleTouchEnd(event: TouchEvent) {
    if (!gestureActive || gestureSource !== 'touch') return;
    const touch = event.changedTouches[0];
    endGesture(touch ? touch.clientX : lastX, touch ? touch.clientY : lastY, 'touch');
  }

  function handleTouchCancel() {
    if (gestureSource === 'touch') {
      resetGesture();
    }
  }

  function handlePointerDown(event: PointerEvent) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    beginGesture(event.clientX, event.clientY, 'pointer', event.target);
  }

  function handlePointerMove(event: PointerEvent) {
    moveGesture(event.clientX, event.clientY, 'pointer');
  }

  function handlePointerUp(event: PointerEvent) {
    endGesture(event.clientX, event.clientY, 'pointer');
  }

  function handlePointerCancel() {
    if (gestureSource === 'pointer') {
      resetGesture();
    }
  }
</script>

<article
  class="bento-tile bento-slider"
  data-span={colSpan}
  data-row-span={rowSpan}
  data-accent={accent}
  data-ratio={aspectRatio}
  data-type="slider"
  aria-label={title}
>
  <div
    class="bento-slider-viewport"
    ontouchstart={handleTouchStart}
    ontouchmove={handleTouchMove}
    ontouchend={handleTouchEnd}
    ontouchcancel={handleTouchCancel}
    onpointerdown={handlePointerDown}
    onpointermove={handlePointerMove}
    onpointerup={handlePointerUp}
    onpointercancel={handlePointerCancel}
  >
    {#each slides as slide, idx (slide.id)}
      <img
        src={slide.src}
        width={slide.width}
        height={slide.height}
        alt={slide.alt}
        loading={idx === 0 ? 'eager' : 'lazy'}
        decoding="async"
        draggable="false"
        class="bento-slider-img"
        class:is-active={idx === activeIndex}
        class:is-dragging={isDragging}
        style:transform={idx === activeIndex && dragOffsetX !== 0 ? `translate3d(${dragOffsetX}px, 0, 0)` : undefined}
        aria-hidden={idx !== activeIndex}
      />
    {/each}

    <div class="bento-slider-scrim" aria-hidden="true"></div>

    <div class="bento-slider-top">
      <span class="bento-slider-title">{title}</span>
      {#if safeCount > 1}
        <div class="bento-slider-nav">
          <button
            type="button"
            class="bento-slider-nav-btn"
            onclick={prevSlide}
            aria-label="Foto anterior"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            class="bento-slider-nav-btn"
            onclick={nextSlide}
            aria-label="Siguiente foto"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      {/if}
    </div>

    <div class="bento-slider-bottom">
      <div class="bento-slider-meta-row">
        {#if currentSlide?.caption}
          <p class="bento-slider-caption">{currentSlide.caption}</p>
        {/if}

        {#if safeCount > 1}
          <div class="bento-slider-dots" role="tablist" aria-label="Seleccionar fotografía">
            {#each slides as slide, idx (slide.id)}
              <button
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Foto ${idx + 1} de ${safeCount}`}
                class="bento-slider-dot"
                class:is-active={idx === activeIndex}
                onclick={() => goToSlide(idx)}
              ></button>
            {/each}
          </div>
        {/if}
      </div>

      <a
        href={buttonHref}
        class="bento-slider-btn"
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
      >
        <span>{buttonLabel}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7 17L17 7" />
          <path d="M7 7h10v10" />
        </svg>
      </a>
    </div>
  </div>
</article>
