import { useState, useRef, useEffect } from 'react';
import {
  IoCloudUpload,
  IoMusicalNote,
  IoImage,
  IoCheckmarkCircle,
  IoAdd,
  IoClose,
} from 'react-icons/io5';
import { catalogApi } from '../../api/catalog.api';
import styles from './Upload.module.css';

interface ArtistOption {
  id: number;
  name: string;
}

interface AlbumOption {
  id: number;
  title: string;
}

const Upload = () => {
  const [artists, setArtists] = useState<ArtistOption[]>([]);
  const [albums, setAlbums] = useState<AlbumOption[]>([]);

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [artistId, setArtistId] = useState<number>(0);
  const [featuredArtistIds, setFeaturedArtistIds] = useState<number[]>([]);
  const [albumId, setAlbumId] = useState<number | undefined>();
  const [trackNumber, setTrackNumber] = useState<number | undefined>();
  const [isExplicit, setIsExplicit] = useState(false);

  const [showNewAlbum, setShowNewAlbum] = useState(false);
  const [newAlbumTitle, setNewAlbumTitle] = useState('');
  const [newAlbumDate, setNewAlbumDate] = useState('');
  const [newAlbumType, setNewAlbumType] = useState('ALBUM');
  const [creatingAlbum, setCreatingAlbum] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState<number>(0);

  const audioInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Загружаем артистов
  useEffect(() => {
    catalogApi.getAllArtists()
      .then(setArtists)
      .catch(() => {
        catalogApi.getPopularArtists().then(setArtists).catch(console.error);
      });
  }, []);

  // Загружаем альбомы при смене артиста
  useEffect(() => {
    if (artistId > 0) {
      catalogApi.getArtistAlbums(artistId)
        .then(setAlbums)
        .catch(() => setAlbums([]));
    } else {
      setAlbums([]);
    }
    setAlbumId(undefined);
    setShowNewAlbum(false);
  }, [artistId]);

  const handleAudioSelect = (file: File) => {
    setAudioFile(file);
    const audio = new Audio();
    audio.src = URL.createObjectURL(file);
    audio.onloadedmetadata = () => {
      setAudioDuration(Math.round(audio.duration * 1000));
      URL.revokeObjectURL(audio.src);
    };

    const nameWithoutExt = file.name.replace(/\.[^.]+$/, '');
    if (nameWithoutExt.includes(' - ')) {
      const [artistPart, titlePart] = nameWithoutExt.split(' - ', 2);
      setTitle(titlePart.trim());
      const matched = artists.find(
        a => a.name.toLowerCase() === artistPart.trim().toLowerCase()
      );
      if (matched) setArtistId(matched.id);
    } else if (!title) {
      setTitle(nameWithoutExt.replace(/[-_]/g, ' '));
    }
  };

  const handleCoverSelect = (file: File) => {
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleCreateAlbum = async () => {
    if (!newAlbumTitle.trim() || !artistId) return;
    try {
      setCreatingAlbum(true);
      const album = await catalogApi.createAlbum({
        title: newAlbumTitle.trim(),
        artistId,
        releaseDate: newAlbumDate || undefined,
        albumType: newAlbumType,
      });
      setAlbums(prev => [...prev, { id: album.id, title: album.title }]);
      setAlbumId(album.id);
      setShowNewAlbum(false);
      setNewAlbumTitle('');
      setNewAlbumDate('');
    } catch {
      setError('Не удалось создать альбом');
    } finally {
      setCreatingAlbum(false);
    }
  };

  const addFeaturedArtist = (id: number) => {
    if (id && id !== artistId && !featuredArtistIds.includes(id)) {
      setFeaturedArtistIds(prev => [...prev, id]);
    }
  };

  const removeFeaturedArtist = (id: number) => {
    setFeaturedArtistIds(prev => prev.filter(a => a !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!audioFile) { setError('Выберите аудио файл'); return; }
    if (!title.trim()) { setError('Введите название'); return; }
    if (!artistId) { setError('Выберите артиста'); return; }

    try {
      setIsUploading(true);
      await catalogApi.uploadTrack({
        audio: audioFile,
        cover: coverFile || undefined,
        title: title.trim(),
        artistId,
        featuredArtistIds: featuredArtistIds.length > 0 ? featuredArtistIds : undefined,
        albumId,
        trackNumber,
        durationMs: audioDuration || undefined,
        isExplicit,
      });
      setSuccess(true);
      setTimeout(() => {
        setAudioFile(null);
        setCoverFile(null);
        setCoverPreview(null);
        setTitle('');
        setTrackNumber(undefined);
        setIsExplicit(false);
        setAudioDuration(0);
        setFeaturedArtistIds([]);
        setSuccess(false);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Загрузка трека</h1>

      {success && (
        <div className={styles.successBanner}>
          <IoCheckmarkCircle />
          <span>Трек успешно загружен!</span>
        </div>
      )}
      {error && <div className={styles.errorBanner}>{error}</div>}

      <form className={styles.form} onSubmit={handleSubmit}>
        {/* Файлы */}
        <div className={styles.fileSection}>
          <div
            className={`${styles.dropZone} ${audioFile ? styles.hasFile : ''}`}
            onClick={() => audioInputRef.current?.click()}
          >
            <input
              ref={audioInputRef} type="file" accept="audio/*" hidden
              onChange={e => e.target.files?.[0] && handleAudioSelect(e.target.files[0])}
            />
            {audioFile ? (
              <>
                <IoMusicalNote className={styles.fileIcon} />
                <span className={styles.fileName}>{audioFile.name}</span>
                <span className={styles.fileSize}>
                  {(audioFile.size / 1024 / 1024).toFixed(1)} MB
                  {audioDuration > 0 && ` • ${Math.floor(audioDuration / 60000)}:${String(Math.floor((audioDuration % 60000) / 1000)).padStart(2, '0')}`}
                </span>
              </>
            ) : (
              <>
                <IoCloudUpload className={styles.uploadIcon} />
                <span className={styles.dropText}>Выберите аудио файл</span>
                <span className={styles.dropHint}>MP3, WAV, FLAC до 50MB</span>
              </>
            )}
          </div>

          <div
            className={`${styles.coverZone} ${coverPreview ? styles.hasCover : ''}`}
            onClick={() => coverInputRef.current?.click()}
          >
            <input
              ref={coverInputRef} type="file" accept="image/*" hidden
              onChange={e => e.target.files?.[0] && handleCoverSelect(e.target.files[0])}
            />
            {coverPreview ? (
              <img src={coverPreview} alt="Cover" className={styles.coverPreview} />
            ) : (
              <>
                <IoImage className={styles.coverIcon} />
                <span>Обложка</span>
              </>
            )}
          </div>
        </div>

        {/* Метаданные */}
        <div className={styles.fields}>
          <div className={styles.field}>
            <label className={styles.label}>Название трека *</label>
            <input
              type="text" className={styles.input} value={title}
              onChange={e => setTitle(e.target.value)} placeholder="Blinding Lights" required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Основной артист *</label>
            <select
              className={styles.select} value={artistId}
              onChange={e => setArtistId(Number(e.target.value))} required
            >
              <option value={0}>Выберите артиста</option>
              {artists.map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>

          {/* Featured артисты */}
          <div className={styles.field}>
            <label className={styles.label}>Featured артисты (feat.)</label>
            <div className={styles.featuredList}>
              {featuredArtistIds.map(fId => {
                const a = artists.find(x => x.id === fId);
                return (
                  <div key={fId} className={styles.featuredTag}>
                    <span>{a?.name || `ID: ${fId}`}</span>
                    <button type="button" className={styles.featuredRemove}
                      onClick={() => removeFeaturedArtist(fId)}>
                      <IoClose />
                    </button>
                  </div>
                );
              })}
              <select className={styles.selectSmall} value=""
                onChange={e => addFeaturedArtist(Number(e.target.value))}>
                <option value="">+ Добавить feat.</option>
                {artists
                  .filter(a => a.id !== artistId && !featuredArtistIds.includes(a.id))
                  .map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
              </select>
            </div>
          </div>

          {/* Альбом */}
          <div className={styles.field}>
            <label className={styles.label}>Альбом</label>
            {!showNewAlbum ? (
              <div className={styles.albumRow}>
                <select className={styles.select} value={albumId || ''}
                  onChange={e => setAlbumId(e.target.value ? Number(e.target.value) : undefined)}>
                  <option value="">Без альбома (сингл)</option>
                  {albums.map(a => (
                    <option key={a.id} value={a.id}>{a.title}</option>
                  ))}
                </select>
                {artistId > 0 && (
                  <button type="button" className={styles.newAlbumBtn}
                    onClick={() => setShowNewAlbum(true)}>
                    <IoAdd /> Новый
                  </button>
                )}
              </div>
            ) : (
              <div className={styles.newAlbumForm}>
                <input type="text" className={styles.input} value={newAlbumTitle}
                  onChange={e => setNewAlbumTitle(e.target.value)} placeholder="Название альбома" />
                <div className={styles.newAlbumRow}>
                  <input type="date" className={styles.input} value={newAlbumDate}
                    onChange={e => setNewAlbumDate(e.target.value)} />
                  <select className={styles.select} value={newAlbumType}
                    onChange={e => setNewAlbumType(e.target.value)}>
                    <option value="ALBUM">Альбом</option>
                    <option value="SINGLE">Сингл</option>
                    <option value="EP">EP</option>
                  </select>
                </div>
                <div className={styles.newAlbumActions}>
                  <button type="button" className={styles.newAlbumSave}
                    onClick={handleCreateAlbum} disabled={creatingAlbum || !newAlbumTitle.trim()}>
                    {creatingAlbum ? 'Создание...' : 'Создать альбом'}
                  </button>
                  <button type="button" className={styles.newAlbumCancel}
                    onClick={() => setShowNewAlbum(false)}>
                    Отмена
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>Номер в альбоме</label>
              <input type="number" className={styles.input} value={trackNumber || ''}
                onChange={e => setTrackNumber(e.target.value ? Number(e.target.value) : undefined)}
                placeholder="1" min={1} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Explicit</label>
              <label className={styles.checkbox}>
                <input type="checkbox" checked={isExplicit}
                  onChange={e => setIsExplicit(e.target.checked)} />
                <span>Ненормативная лексика</span>
              </label>
            </div>
          </div>
        </div>

        <button type="submit" className={styles.submitBtn} disabled={isUploading || !audioFile}>
          {isUploading ? 'Загрузка...' : 'Загрузить трек'}
        </button>
      </form>
    </div>
  );
};

export default Upload;