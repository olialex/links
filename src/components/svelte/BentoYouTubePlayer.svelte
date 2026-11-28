<script lang="ts">
  import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from '../../lib/youtube';

  interface Props {
    title: string;
    videoId: string;
    colSpan: 1 | 2 | 3 | 4;
    rowSpan: 1 | 2;
    accent: string;
    meta?: string;
    posterSrc?: string;
    posterWidth?: number;
    posterHeight?: number;
  }

  let {
    title,
    videoId,
    colSpan,
    rowSpan,
    accent,
    meta,
    posterSrc,
    posterWidth = 1280,
    posterHeight = 720,
  }: Props = $props();

  let isPlaying = $state(false);

  const resolvedPoster = $derived(posterSrc || getYouTubeThumbnailUrl(videoId));
  const embedUrl = $derived(getYouTubeEmbedUrl(videoId));

  function startPlayback() {
    isPlaying = true;
  }
</script>

<article
  class="bento-tile bento-youtube"
  data-span={colSpan}
  data-row-span={rowSpan}
  data-accent={accent}
  data-type="youtube"
  aria-label={title}
>
  <div class="bento-youtube-stage">
    {#if isPlaying}
      <iframe
        class="bento-youtube-iframe"
        src={embedUrl}
        title={title}
        loading="eager"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
      ></iframe>
    {:else}
      <img
        src={resolvedPoster}
        width={posterWidth}
        height={posterHeight}
        alt={`Miniatura de ${title}`}
        loading="lazy"
        decoding="async"
        class="bento-youtube-poster"
      />
      <div class="bento-youtube-scrim" aria-hidden="true"></div>

      <div class="bento-youtube-top">
        {#if meta}
          <span class="bento-youtube-meta">{meta}</span>
        {:else}
          <span class="bento-youtube-meta">YouTube</span>
        {/if}

        <span class="bento-youtube-brand" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
          </svg>
        </span>
      </div>

      <button
        type="button"
        class="bento-youtube-play"
        onclick={startPlayback}
        aria-label={`Reproducir video: ${title}`}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M8 5.14v14l11-7-11-7Z" />
        </svg>
      </button>

      <div class="bento-youtube-bottom">
        <h3 class="bento-youtube-title">{title}</h3>
      </div>
    {/if}
  </div>
</article>
