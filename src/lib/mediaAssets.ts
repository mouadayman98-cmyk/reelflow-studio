// Reliable public MP4 sources (Pexels CDN) for previews / demo layers.
export const PEXELS_VIDEOS = {
  creatorTalking:
    'https://videos.pexels.com/video-files/2772930/2772930-sd_960_540_30fps.mp4',
  laptopWork:
    'https://videos.pexels.com/video-files/3141208/3141208-sd_960_540_25fps.mp4',
  carCity:
    'https://videos.pexels.com/video-files/3064204/3064204-sd_960_540_30fps.mp4',
  streetStyle:
    'https://videos.pexels.com/video-files/7578541/7578541-sd_960_540_30fps.mp4',
  financeDesk:
    'https://videos.pexels.com/video-files/7569650/7569650-sd_960_540_25fps.mp4',
  documentary:
    'https://videos.pexels.com/video-files/3195394/3195394-sd_960_540_25fps.mp4',
  cinematic:
    'https://videos.pexels.com/video-files/3571264/3571264-sd_960_540_30fps.mp4',
  product:
    'https://videos.pexels.com/video-files/3185390/3185390-sd_960_540_25fps.mp4',
  podcast:
    'https://videos.pexels.com/video-files/6894107/6894107-sd_960_540_25fps.mp4',
  neon:
    'https://videos.pexels.com/video-files/2795730/2795730-sd_960_540_25fps.mp4',
  fitness:
    'https://videos.pexels.com/video-files/5319099/5319099-sd_960_540_25fps.mp4',
  travel:
    'https://videos.pexels.com/video-files/2169880/2169880-sd_960_540_30fps.mp4',
} as const

export const PEXELS_POSTERS = {
  creatorTalking:
    'https://images.pexels.com/videos/2772930/free-video-2772930.jpg?auto=compress&cs=tinysrgb&w=800',
  carCity:
    'https://images.pexels.com/videos/3064204/free-video-3064204.jpg?auto=compress&cs=tinysrgb&w=800',
  cinematic:
    'https://images.pexels.com/videos/3571264/free-video-3571264.jpg?auto=compress&cs=tinysrgb&w=800',
}

export type PexelsKey = keyof typeof PEXELS_VIDEOS

export function pickVideo(index: number): string {
  const keys = Object.keys(PEXELS_VIDEOS) as PexelsKey[]
  return PEXELS_VIDEOS[keys[index % keys.length]]
}
