<template>
  <section class="hero-video" aria-label="首页视频背景">
    <Swiper 
      class="video-swiper" 
      :modules="modules" 
      effect="fade" 
      :loop="true" 
      :speed="1200"
      :autoplay="{ delay: 5200, disableOnInteraction: false }"
      :pagination="{ clickable: true }"
      :navigation="true"
    >
      <SwiperSlide v-for="(slide, index) in slides" :key="slide.src">
        <div class="video-container" :class="{ 'is-active': activeIndex === index }">
          <video 
            ref="videoRefs"
            class="background-video" 
            :autoplay="options.autoplay"
            :muted="options.muted"
            :loop="options.loop"
            :playsinline="options.playsinline"
            :preload="options.preload"
            :poster="slide.poster"
            :aria-label="slide.alt"
            @loadeddata="onVideoLoaded(index)"
          >
            <source :src="slide.src" type="video/mp4" />
            <source :src="slide.src.replace('.mp4', '.webm')" type="video/webm" />
          </video>
          <div class="video-filters"></div>
        </div>
      </SwiperSlide>
    </Swiper>
    
    <div class="video-overlay"></div>
    <div class="video-gradient-overlay"></div>
    
    <div class="video-controls">
      <button class="control-btn play-pause" @click="togglePlayPause" :aria-label="isPlaying ? '暂停视频' : '播放视频'">
        <svg v-if="!isPlaying" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
        </svg>
      </button>
    </div>
    
    <div class="video-indicators">
      <div 
        v-for="(slide, index) in slides" 
        :key="index"
        class="indicator-dot"
        :class="{ 'is-active': activeIndex === index }"
        @click="goToSlide(index)"
      ></div>
    </div>
  </section>
</template>

<script setup>import { ref, onMounted, onUnmounted, watch } from 'vue';
import { Autoplay, EffectFade, Pagination, Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/vue';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
const props = defineProps({
 slides: {
 type: Array,
 required: true,
 },
 options: {
 type: Object,
 default: () => ({
 autoplay: true,
 muted: true,
 loop: true,
 playsinline: true,
 preload: 'metadata'
 })
 },
});
const modules = [Autoplay, EffectFade, Pagination, Navigation];
const videoRefs = ref([]);
const activeIndex = ref(0);
const isPlaying = ref(true);
const loadedVideos = ref(new Set());
const onVideoLoaded = (index) => {
 loadedVideos.value.add(index);
};
const togglePlayPause = () => {
 isPlaying.value = !isPlaying.value;
 videoRefs.value.forEach(video => {
 if (video) {
 if (isPlaying.value) {
 video.play();
 }
 else {
 video.pause();
 }
 }
 });
};
const goToSlide = (index) => {
 activeIndex.value = index;
};
watch(activeIndex, (newIndex) => {
 if (loadedVideos.value.has(newIndex) && videoRefs.value[newIndex]) {
 videoRefs.value[newIndex].play();
 }
});
onMounted(() => {
 if (videoRefs.value[0]) {
 videoRefs.value[0].play();
 }
});
onUnmounted(() => {
 videoRefs.value.forEach(video => {
 if (video) {
 video.pause();
 video.src = '';
 }
 });
});
</script>

<style scoped>
.hero-video,
.video-swiper,
:deep(.swiper-wrapper),
:deep(.swiper-slide) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.hero-video {
  z-index: 1;
  overflow: hidden;
}

.video-container {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 1.2s var(--ease-out-expo);
}

.video-container.is-active {
  opacity: 1;
}

.background-video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.05);
  transition: transform 8s var(--ease-out-expo);
}

.video-container.is-active .background-video {
  transform: scale(1);
}

.video-filters {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    135deg,
    rgba(0, 0, 0, 0.15) 0%,
    rgba(0, 0, 0, 0.05) 50%,
    rgba(0, 0, 0, 0.1) 100%
  );
  filter: brightness(0.95) contrast(1.05) saturate(1.1);
}

.video-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: radial-gradient(
    ellipse at center bottom,
    rgba(0, 0, 0, 0.4) 0%,
    rgba(0, 0, 0, 0.5) 40%,
    rgba(0, 0, 0, 0.7) 100%
  );
  pointer-events: none;
}

.video-gradient-overlay {
  position: absolute;
  inset: 0;
  z-index: 3;
  background: 
    linear-gradient(to top, rgba(0, 0, 0, 0.6) 0%, transparent 30%),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.3) 0%, transparent 20%);
  pointer-events: none;
}

.video-controls {
  position: absolute;
  bottom: 32px;
  right: 32px;
  z-index: 10;
  display: flex;
  gap: 12px;
}

.control-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  cursor: pointer;
  backdrop-filter: blur(12px);
  transition: 
    background 0.3s var(--ease-out-expo),
    transform 0.3s var(--ease-out-expo);
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(1.05);
}

.control-btn svg {
  width: 20px;
  height: 20px;
}

.video-indicators {
  position: absolute;
  bottom: 32px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: flex;
  gap: 12px;
}

.indicator-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  cursor: pointer;
  transition: 
    background 0.3s var(--ease-out-expo),
    transform 0.3s var(--ease-out-expo),
    width 0.3s var(--ease-out-expo);
}

.indicator-dot:hover {
  background: rgba(255, 255, 255, 0.7);
  transform: scale(1.2);
}

.indicator-dot.is-active {
  width: 28px;
  border-radius: 999px;
  background: #ffffff;
}

:deep(.swiper-pagination) {
  display: none;
}

:deep(.swiper-button-next),
:deep(.swiper-button-prev) {
  display: none;
}

@media (max-width: 768px) {
  .video-controls {
    bottom: 20px;
    right: 20px;
  }
  
  .control-btn {
    width: 40px;
    height: 40px;
  }
  
  .video-indicators {
    bottom: 20px;
    gap: 8px;
  }
  
  .indicator-dot {
    width: 8px;
    height: 8px;
  }
  
  .indicator-dot.is-active {
    width: 22px;
  }
  
  .background-video {
    transform: scale(1.1);
  }
  
  .video-container.is-active .background-video {
    transform: scale(1.05);
  }
}

@media (prefers-reduced-motion: reduce) {
  .video-container,
  .background-video,
  .control-btn,
  .indicator-dot {
    transition: none;
  }
  
  .background-video {
    transform: scale(1);
  }
}
</style>