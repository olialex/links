<script lang="ts">
  import { onMount } from 'svelte';

  export interface OptimizedHeroBgSlide {
    id: string;
    src: string;
    width: number;
    height: number;
    alt: string;
  }

  interface Props {
    slides: OptimizedHeroBgSlide[];
  }

  let { slides }: Props = $props();
  let activeIndex = $state(0);

  onMount(() => {
    if (slides.length <= 1) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const timer = setInterval(() => {
      activeIndex = (activeIndex + 1) % slides.length;
    }, 4500);

    return () => clearInterval(timer);
  });
</script>

{#if slides.length > 0}
  <div class="hero-bg-slider" data-testid="hero-bg-slider">
    {#each slides as slide, idx (slide.id)}
      <img
        src={slide.src}
        width={slide.width}
        height={slide.height}
        alt={slide.alt}
        loading={idx === 0 ? 'eager' : 'lazy'}
        decoding="async"
        class="hero-bg-img"
        class:is-active={idx === activeIndex}
        aria-hidden={idx !== activeIndex}
      />
    {/each}
    <div class="hero-bg-fade" aria-hidden="true"></div>
  </div>
{/if}
