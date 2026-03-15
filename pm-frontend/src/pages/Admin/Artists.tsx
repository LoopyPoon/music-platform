import { useState, useEffect, useRef } from 'react';
import { IoAdd, IoImage, IoCheckmarkCircle, IoTrash } from 'react-icons/io5';
import { catalogApi } from '../../api/catalog.api';
import styles from './Artists.module.css';
import type { Artist as CatalogArtist } from '../../types/catalog.types';


const Artists = () => {
    const [artists, setArtists] = useState<CatalogArtist[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const imageRef = useRef<HTMLInputElement>(null);

  const loadArtists = () => {
    catalogApi.getAllArtists().then(setArtists).catch(console.error);
  };

  useEffect(() => { loadArtists(); }, []);

  const handleImageSelect = (file: File) => {
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Введите имя артиста'); return; }

    try {
      setIsLoading(true);
      setError(null);
      await catalogApi.createArtist({ name: name.trim(), bio: bio.trim() || undefined, image: image || undefined });
      setSuccess(true);
      setName('');
      setBio('');
      setImage(null);
      setImagePreview(null);
      loadArtists();
      setTimeout(() => { setSuccess(false); setShowForm(false); }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Артисты</h1>
        <button className={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          <IoAdd /> {showForm ? 'Отмена' : 'Добавить артиста'}
        </button>
      </div>

      {showForm && (
        <form className={styles.form} onSubmit={handleSubmit}>
          {success && (
            <div className={styles.successBanner}>
              <IoCheckmarkCircle /> Артист добавлен!
            </div>
          )}
          {error && <div className={styles.errorBanner}>{error}</div>}

          <div className={styles.formRow}>
            <div
              className={`${styles.imageZone} ${imagePreview ? styles.hasImage : ''}`}
              onClick={() => imageRef.current?.click()}
            >
              <input ref={imageRef} type="file" accept="image/*" hidden
                onChange={e => e.target.files?.[0] && handleImageSelect(e.target.files[0])} />
              {imagePreview ? (
                <img src={imagePreview} alt="" className={styles.imagePreview} />
              ) : (
                <><IoImage className={styles.imageIcon} /><span>Фото</span></>
              )}
            </div>

            <div className={styles.formFields}>
              <input type="text" className={styles.input} value={name}
                onChange={e => setName(e.target.value)} placeholder="Имя артиста *" required />
              <textarea className={styles.textarea} value={bio}
                onChange={e => setBio(e.target.value)} placeholder="Биография (необязательно)"
                rows={3} />
            </div>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={isLoading}>
            {isLoading ? 'Создание...' : 'Создать артиста'}
          </button>
        </form>
      )}

      <div className={styles.list}>
        {artists.map(artist => (
          <div key={artist.id} className={styles.listItem}>
            <div className={styles.listAvatar}>
            {artist.imageUrl ? (
                <img src={artist.imageUrl} alt={artist.name} />
            ) : (
                <span>{artist.name[0]}</span>
            )}
            </div>
            <div className={styles.listInfo}>
              <span className={styles.listName}>{artist.name}</span>
              <span className={styles.listId}>ID: {artist.id}</span>
            </div>
          </div>
        ))}

        {artists.length === 0 && (
          <p className={styles.empty}>Нет артистов. Добавьте первого!</p>
        )}
      </div>
    </div>
  );
};

export default Artists;
