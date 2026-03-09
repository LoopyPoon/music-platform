import { useRef, useCallback, useState } from 'react';
import {
  IoPlaySkipBack,
  IoPlaySkipForward,
  IoPlay,
  IoPause,
  IoShuffle,
  IoRepeat,
  IoVolumeHigh,
  IoVolumeMedium,
  IoVolumeLow,
  IoVolumeMute,
} from 'react-icons/io5';
import { MdOutlineQueueMusic, MdOpenInFull } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { usePlayerStore } from '../../store/PlayerStore';
import styles from './Player.module.css';

const formatTime = (seconds: number): string => {
  if (!seconds || !isFinite(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const Player = () => {
  const {
    currentTrack,
    isPlaying,
    volume,
    progress,
    currentTime,
    duration,
    togglePlay,
    setVolume,
    seekTo,
    nextTrack,
    prevTrack,
  } = usePlayerStore();

  const navigate = useNavigate();
  const progressRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);
  const [isDraggingProgress, setIsDraggingProgress] = useState(false);
  const [isDraggingVolume, setIsDraggingVolume] = useState(false);

  // ===== PROGRESS BAR DRAG =====
  const calcProgress = useCallback((e: MouseEvent | React.MouseEvent) => {
    if (!progressRef.current) return null;
    const rect = progressRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  }, []);

  const handleProgressMouseDown = useCallback((e: React.MouseEvent) => {
    const percent = calcProgress(e);
    if (percent !== null) seekTo(percent);
    setIsDraggingProgress(true);

    const onMouseMove = (ev: MouseEvent) => {
      const p = calcProgress(ev);
      if (p !== null) seekTo(p);
    };
    const onMouseUp = () => {
      setIsDraggingProgress(false);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, [calcProgress, seekTo]);

  // ===== VOLUME BAR DRAG =====
  const calcVolume = useCallback((e: MouseEvent | React.MouseEvent) => {
    if (!volumeRef.current) return null;
    const rect = volumeRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  }, []);

  const handleVolumeMouseDown = useCallback((e: React.MouseEvent) => {
    const vol = calcVolume(e);
    if (vol !== null) setVolume(vol);
    setIsDraggingVolume(true);

    const onMouseMove = (ev: MouseEvent) => {
      const v = calcVolume(ev);
      if (v !== null) setVolume(v);
    };
    const onMouseUp = () => {
      setIsDraggingVolume(false);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, [calcVolume, setVolume]);

  const getVolumeIcon = () => {
    if (volume === 0) return <IoVolumeMute />;
    if (volume < 0.3) return <IoVolumeLow />;
    if (volume < 0.7) return <IoVolumeMedium />;
    return <IoVolumeHigh />;
  };

  const trackDuration = duration || currentTrack?.duration || 0;

  if (!currentTrack) {
    return null;
  }

  return (
    <footer className={styles.player}>
      {/* Левая часть — инфо */}
      <div className={styles.trackInfo}>
        <div className={styles.albumCover}>
          {currentTrack.coverUrl ? (
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className={styles.albumCoverPlaceholder} />
          )}
        </div>
        <div className={styles.trackDetails}>
          <span className={styles.trackName}>{currentTrack.title}</span>
          <span className={styles.artistName}>{currentTrack.artist}</span>
        </div>
      </div>

      {/* Центр — управление */}
      <div className={styles.controls}>
        <div className={styles.controlButtons}>
          <button className={`${styles.controlButton} ${styles.shuffleButton}`}>
            <IoShuffle />
          </button>
          <button
            className={`${styles.controlButton} ${styles.skipButton}`}
            onClick={prevTrack}
          >
            <IoPlaySkipBack />
          </button>
          <button className={styles.playButton} onClick={togglePlay}>
            {isPlaying ? <IoPause /> : <IoPlay className={styles.playIcon} />}
          </button>
          <button
            className={`${styles.controlButton} ${styles.skipButton}`}
            onClick={nextTrack}
          >
            <IoPlaySkipForward />
          </button>
          <button className={`${styles.controlButton} ${styles.repeatButton}`}>
            <IoRepeat />
          </button>
        </div>

        <div className={styles.progressContainer}>
          <span className={styles.time}>{formatTime(currentTime)}</span>
          <div
            className={styles.progressBar}
            ref={progressRef}
            onMouseDown={handleProgressMouseDown}
          >
            <div
              className={styles.progressFill}
              style={{ width: `${progress}%` }}
            >
              <div className={styles.progressThumb} />
            </div>
          </div>
          <span className={styles.time}>{formatTime(trackDuration)}</span>
        </div>
      </div>

      {/* Правая часть */}
      <div className={styles.extraControls}>
        <button
          className={`${styles.controlButton} ${styles.queueButton}`}
          onClick={() => navigate('/queue')}
        >
          <MdOutlineQueueMusic />
        </button>
        <div className={styles.volumeControl}>
          <button
            className={styles.controlButton}
            onClick={() => setVolume(volume === 0 ? 0.7 : 0)}
          >
            {getVolumeIcon()}
          </button>
          <div
            className={styles.volumeBar}
            ref={volumeRef}
            onMouseDown={handleVolumeMouseDown}
          >
            <div
              className={styles.volumeFill}
              style={{ width: `${volume * 100}%` }}
            >
              <div className={styles.volumeThumb} />
            </div>
          </div>
        </div>
        <button className={`${styles.controlButton} ${styles.fullscreenButton}`}>
          <MdOpenInFull />
        </button>
      </div>
    </footer>
  );
};

export default Player;