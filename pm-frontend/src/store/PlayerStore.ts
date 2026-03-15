import { create } from 'zustand';

export interface PlayerTrack {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number;
  coverUrl: string;
  audioUrl: string;
}

interface PlayerState {
  currentTrack: PlayerTrack | null;
  isPlaying: boolean;
  volume: number;
  progress: number;
  currentTime: number;
  duration: number;
  audio: HTMLAudioElement | null;
  queue: PlayerTrack[];
  queueIndex: number;

  setTrack: (track: PlayerTrack) => void;
  togglePlay: () => void;
  setVolume: (volume: number) => void;
  setProgress: (progress: number) => void;
  seekTo: (percent: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  addToQueue: (track: PlayerTrack) => void;
  setQueue: (tracks: PlayerTrack[], startIndex?: number) => void;
  cleanup: () => void;
}

// Единый Audio элемент
let globalAudio: HTMLAudioElement | null = null;

const getAudio = (): HTMLAudioElement => {
  if (!globalAudio) {
    globalAudio = new Audio();
    globalAudio.preload = 'auto';
  }
  return globalAudio;
};

// Загружаем сохранённую громкость
const getSavedVolume = (): number => {
  const saved = localStorage.getItem('player_volume');
  if (saved !== null) {
    const vol = parseFloat(saved);
    if (!isNaN(vol) && vol >= 0 && vol <= 1) return vol;
  }
  return 0.7;
};

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  isPlaying: false,
  volume: getSavedVolume(),
  progress: 0,
  currentTime: 0,
  duration: 0,
  audio: null,
  queue: [],
  queueIndex: -1,

  setTrack: (track) => {
    const audio = getAudio();
    const state = get();

    // Убираем старые listeners
    audio.onended = null;
    audio.ontimeupdate = null;
    audio.onloadedmetadata = null;
    audio.onerror = null;

    // Если трек не в очереди — добавляем в очередь
    let newQueue = [...state.queue];
    let newIndex = newQueue.findIndex(t => t.id === track.id);

    if (newIndex === -1) {
      // Трек не в очереди — добавляем после текущего
      const insertAt = state.queueIndex >= 0 ? state.queueIndex + 1 : 0;
      newQueue.splice(insertAt, 0, track);
      newIndex = insertAt;
    }

    // Устанавливаем новый трек
    audio.src = track.audioUrl;
    audio.volume = state.volume;

    // Listeners
    audio.onloadedmetadata = () => {
      set({ duration: audio.duration });
    };

    audio.ontimeupdate = () => {
      const currentTime = audio.currentTime;
      const duration = audio.duration || track.duration;
      const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
      set({ currentTime, progress });
    };

    audio.onended = () => {
      // Автопереключение на следующий трек
      const { queue, queueIndex } = get();
      if (queueIndex >= 0 && queueIndex < queue.length - 1) {
        get().nextTrack();
      } else {
        set({ isPlaying: false, progress: 0, currentTime: 0 });
      }
    };

    audio.onerror = (e) => {
      console.error('Audio playback error:', e);
      set({ isPlaying: false });
    };

    // Играем
    audio.play()
      .then(() => set({
        currentTrack: track,
        isPlaying: true,
        audio,
        queue: newQueue,
        queueIndex: newIndex,
      }))
      .catch((err) => {
        console.error('Failed to play:', err);
        set({
          currentTrack: track,
          isPlaying: false,
          audio,
          queue: newQueue,
          queueIndex: newIndex,
        });
      });
  },

  togglePlay: () => {
    const audio = getAudio();
    const { isPlaying, currentTrack } = get();

    if (!currentTrack) return;

    if (isPlaying) {
      audio.pause();
      set({ isPlaying: false });
    } else {
      audio.play()
        .then(() => set({ isPlaying: true }))
        .catch(console.error);
    }
  },

  setVolume: (volume) => {
    const audio = getAudio();
    audio.volume = volume;
    localStorage.setItem('player_volume', String(volume));
    set({ volume });
  },

  setProgress: (progress) => {
    set({ progress });
  },

  seekTo: (percent) => {
    const audio = getAudio();
    const duration = audio.duration || get().duration;
    if (duration > 0) {
      audio.currentTime = (percent / 100) * duration;
      set({ progress: percent, currentTime: audio.currentTime });
    }
  },

  nextTrack: () => {
    const { queue, queueIndex } = get();
    if (queueIndex >= 0 && queueIndex < queue.length - 1) {
      const nextIndex = queueIndex + 1;
      const nextTrack = queue[nextIndex];

      const audio = getAudio();
      audio.onended = null;
      audio.ontimeupdate = null;
      audio.onloadedmetadata = null;
      audio.onerror = null;

      audio.src = nextTrack.audioUrl;
      audio.volume = get().volume;

      audio.onloadedmetadata = () => {
        set({ duration: audio.duration });
      };

      audio.ontimeupdate = () => {
        const currentTime = audio.currentTime;
        const duration = audio.duration || nextTrack.duration;
        const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
        set({ currentTime, progress });
      };

      audio.onended = () => {
        const { queue: q, queueIndex: qi } = get();
        if (qi >= 0 && qi < q.length - 1) {
          get().nextTrack();
        } else {
          set({ isPlaying: false, progress: 0, currentTime: 0 });
        }
      };

      audio.onerror = (e) => {
        console.error('Audio error:', e);
        set({ isPlaying: false });
      };

      audio.play()
        .then(() => set({
          currentTrack: nextTrack,
          isPlaying: true,
          queueIndex: nextIndex,
          progress: 0,
          currentTime: 0,
        }))
        .catch(console.error);
    }
  },

  prevTrack: () => {
    const audio = getAudio();
    // Если больше 3 секунд — перемотка в начало
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      set({ progress: 0, currentTime: 0 });
      return;
    }
    const { queue, queueIndex } = get();
    if (queueIndex > 0) {
      const prevIndex = queueIndex - 1;
      const prevTrack = queue[prevIndex];

      audio.onended = null;
      audio.ontimeupdate = null;
      audio.onloadedmetadata = null;
      audio.onerror = null;

      audio.src = prevTrack.audioUrl;
      audio.volume = get().volume;

      audio.onloadedmetadata = () => {
        set({ duration: audio.duration });
      };

      audio.ontimeupdate = () => {
        const currentTime = audio.currentTime;
        const duration = audio.duration || prevTrack.duration;
        const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
        set({ currentTime, progress });
      };

      audio.onended = () => {
        const { queue: q, queueIndex: qi } = get();
        if (qi >= 0 && qi < q.length - 1) {
          get().nextTrack();
        } else {
          set({ isPlaying: false, progress: 0, currentTime: 0 });
        }
      };

      audio.play()
        .then(() => set({
          currentTrack: prevTrack,
          isPlaying: true,
          queueIndex: prevIndex,
          progress: 0,
          currentTime: 0,
        }))
        .catch(console.error);
    } else {
      audio.currentTime = 0;
      set({ progress: 0, currentTime: 0 });
    }
  },

  addToQueue: (track) => {
    set((state) => ({ queue: [...state.queue, track] }));
  },

  setQueue: (tracks, startIndex = 0) => {
    set({ queue: tracks, queueIndex: startIndex });
  },

  cleanup: () => {
    const audio = getAudio();
    audio.pause();
    audio.src = '';
    set({
      currentTrack: null,
      isPlaying: false,
      progress: 0,
      currentTime: 0,
      queue: [],
      queueIndex: -1,
    });
  },
}));