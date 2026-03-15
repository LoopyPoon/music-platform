import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  IoArrowBack,
  IoPersonOutline,
  IoMusicalNotesOutline,
  IoNotificationsOutline,
  IoLockClosedOutline,
  IoColorPaletteOutline,
  IoLanguageOutline,
  IoInformationCircleOutline,
  IoChevronForward,
  IoCheckmark,
  IoMoon,
  IoSunny
} from 'react-icons/io5';
import styles from './Settings.module.css';

type AudioQuality = 'auto' | 'low' | 'normal' | 'high' | 'very_high';
type Theme = 'dark' | 'light' | 'system';

interface SettingsState {
  audioQuality: AudioQuality;
  downloadQuality: AudioQuality;
  normalizeVolume: boolean;
  crossfade: number;
  showExplicitContent: boolean;
  autoplay: boolean;
  theme: Theme;
  language: string;
  notifications: {
    newMusic: boolean;
    concerts: boolean;
    updates: boolean;
  };
  privacy: {
    privateSession: boolean;
    showActivity: boolean;
  };
}

const defaultSettings: SettingsState = {
  audioQuality: 'auto',
  downloadQuality: 'high',
  normalizeVolume: true,
  crossfade: 0,
  showExplicitContent: true,
  autoplay: true,
  theme: 'dark',
  language: 'ru',
  notifications: {
    newMusic: true,
    concerts: false,
    updates: true,
  },
  privacy: {
    privateSession: false,
    showActivity: true,
  },
};

const audioQualityOptions = [
  { value: 'auto', label: 'Авто', description: 'Зависит от соединения' },
  { value: 'low', label: 'Низкое', description: '24 кбит/с' },
  { value: 'normal', label: 'Обычное', description: '96 кбит/с' },
  { value: 'high', label: 'Высокое', description: '160 кбит/с' },
  { value: 'very_high', label: 'Очень высокое', description: '320 кбит/с' },
];

const Settings = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const updateSetting = <K extends keyof SettingsState>(
    key: K, 
    value: SettingsState[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const updateNestedSetting = <
    K extends 'notifications' | 'privacy',
    NK extends keyof SettingsState[K]
  >(
    key: K,
    nestedKey: NK,
    value: SettingsState[K][NK]
  ) => {
    setSettings(prev => ({
      ...prev,
      [key]: { ...prev[key], [nestedKey]: value }
    }));
  };

  return (
    <div className={styles.settings}>
      {/* Шапка */}
      <div className={styles.header}>
        <button className={styles.backButton} onClick={() => navigate(-1)}>
          <IoArrowBack />
        </button>
        <h1 className={styles.title}>Настройки</h1>
      </div>

      <div className={styles.content}>
        {/* Аккаунт */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Аккаунт</h2>
          
          <div 
            className={styles.settingItem}
            onClick={() => navigate('/profile')}
          >
            <div className={styles.settingIcon}>
              <IoPersonOutline />
            </div>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Профиль</span>
              <span className={styles.settingDescription}>Изменить имя, фото и email</span>
            </div>
            <IoChevronForward className={styles.settingArrow} />
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingIcon}>
              <IoLockClosedOutline />
            </div>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Безопасность</span>
              <span className={styles.settingDescription}>Пароль и двухфакторная аутентификация</span>
            </div>
            <IoChevronForward className={styles.settingArrow} />
          </div>
        </section>

        {/* Воспроизведение */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Воспроизведение</h2>
          
          <div 
            className={styles.settingItem}
            onClick={() => setActiveSection(activeSection === 'quality' ? null : 'quality')}
          >
            <div className={styles.settingIcon}>
              <IoMusicalNotesOutline />
            </div>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Качество музыки</span>
              <span className={styles.settingDescription}>
                {audioQualityOptions.find(o => o.value === settings.audioQuality)?.label}
              </span>
            </div>
            <IoChevronForward className={`${styles.settingArrow} ${activeSection === 'quality' ? styles.rotated : ''}`} />
          </div>

          {activeSection === 'quality' && (
            <div className={styles.settingOptions}>
              {audioQualityOptions.map((option) => (
                <div 
                  key={option.value}
                  className={`${styles.optionItem} ${settings.audioQuality === option.value ? styles.selected : ''}`}
                  onClick={() => updateSetting('audioQuality', option.value as AudioQuality)}
                >
                  <div className={styles.optionInfo}>
                    <span className={styles.optionLabel}>{option.label}</span>
                    <span className={styles.optionDescription}>{option.description}</span>
                  </div>
                  {settings.audioQuality === option.value && (
                    <IoCheckmark className={styles.optionCheck} />
                  )}
                </div>
              ))}
            </div>
          )}

          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Нормализация громкости</span>
              <span className={styles.settingDescription}>
                Установить одинаковый уровень громкости для всех треков
              </span>
            </div>
            <label className={styles.toggle}>
              <input 
                type="checkbox"
                checked={settings.normalizeVolume}
                onChange={(e) => updateSetting('normalizeVolume', e.target.checked)}
              />
              <span className={styles.toggleSlider} />
            </label>
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Кроссфейд</span>
              <span className={styles.settingDescription}>
                {settings.crossfade === 0 ? 'Выкл' : `${settings.crossfade} сек`}
              </span>
            </div>
            <input 
              type="range"
              min="0"
              max="12"
              value={settings.crossfade}
              onChange={(e) => updateSetting('crossfade', parseInt(e.target.value))}
              className={styles.slider}
            />
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Автовоспроизведение</span>
              <span className={styles.settingDescription}>
                Воспроизводить похожие треки после окончания очереди
              </span>
            </div>
            <label className={styles.toggle}>
              <input 
                type="checkbox"
                checked={settings.autoplay}
                onChange={(e) => updateSetting('autoplay', e.target.checked)}
              />
              <span className={styles.toggleSlider} />
            </label>
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Показывать ненормативный контент</span>
              <span className={styles.settingDescription}>
                Треки с пометкой «Explicit»
              </span>
            </div>
            <label className={styles.toggle}>
              <input 
                type="checkbox"
                checked={settings.showExplicitContent}
                onChange={(e) => updateSetting('showExplicitContent', e.target.checked)}
              />
              <span className={styles.toggleSlider} />
            </label>
          </div>
        </section>

        {/* Внешний вид */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Внешний вид</h2>
          
          <div className={styles.themeSelector}>
            <button 
              className={`${styles.themeOption} ${settings.theme === 'dark' ? styles.active : ''}`}
              onClick={() => updateSetting('theme', 'dark')}
            >
              <IoMoon />
              <span>Тёмная</span>
            </button>
            <button 
              className={`${styles.themeOption} ${settings.theme === 'light' ? styles.active : ''}`}
              onClick={() => updateSetting('theme', 'light')}
            >
              <IoSunny />
              <span>Светлая</span>
            </button>
            <button 
              className={`${styles.themeOption} ${settings.theme === 'system' ? styles.active : ''}`}
              onClick={() => updateSetting('theme', 'system')}
            >
              <IoColorPaletteOutline />
              <span>Системная</span>
            </button>
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingIcon}>
              <IoLanguageOutline />
            </div>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Язык</span>
              <span className={styles.settingDescription}>Русский</span>
            </div>
            <IoChevronForward className={styles.settingArrow} />
          </div>
        </section>

        {/* Уведомления */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Уведомления</h2>
          
          <div className={styles.settingItem}>
            <div className={styles.settingIcon}>
              <IoNotificationsOutline />
            </div>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Новая музыка</span>
              <span className={styles.settingDescription}>
                Релизы от исполнителей, на которых вы подписаны
              </span>
            </div>
            <label className={styles.toggle}>
              <input 
                type="checkbox"
                checked={settings.notifications.newMusic}
                onChange={(e) => updateNestedSetting('notifications', 'newMusic', e.target.checked)}
              />
              <span className={styles.toggleSlider} />
            </label>
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Концерты</span>
              <span className={styles.settingDescription}>
                Уведомления о концертах в вашем городе
              </span>
            </div>
            <label className={styles.toggle}>
              <input 
                type="checkbox"
                checked={settings.notifications.concerts}
                onChange={(e) => updateNestedSetting('notifications', 'concerts', e.target.checked)}
              />
              <span className={styles.toggleSlider} />
            </label>
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Обновления приложения</span>
              <span className={styles.settingDescription}>
                Новые функции и улучшения
              </span>
            </div>
            <label className={styles.toggle}>
              <input 
                type="checkbox"
                checked={settings.notifications.updates}
                onChange={(e) => updateNestedSetting('notifications', 'updates', e.target.checked)}
              />
              <span className={styles.toggleSlider} />
            </label>
          </div>
        </section>

        {/* Приватность */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Приватность</h2>
          
          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Приватный сеанс</span>
              <span className={styles.settingDescription}>
                Не сохранять историю прослушиваний
              </span>
            </div>
            <label className={styles.toggle}>
              <input 
                type="checkbox"
                checked={settings.privacy.privateSession}
                onChange={(e) => updateNestedSetting('privacy', 'privateSession', e.target.checked)}
              />
              <span className={styles.toggleSlider} />
            </label>
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Показывать активность</span>
              <span className={styles.settingDescription}>
                Друзья видят, что вы слушаете
              </span>
            </div>
            <label className={styles.toggle}>
              <input 
                type="checkbox"
                checked={settings.privacy.showActivity}
                onChange={(e) => updateNestedSetting('privacy', 'showActivity', e.target.checked)}
              />
              <span className={styles.toggleSlider} />
            </label>
          </div>
        </section>

        {/* О приложении */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>О приложении</h2>
          
          <div className={styles.settingItem}>
            <div className={styles.settingIcon}>
              <IoInformationCircleOutline />
            </div>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Версия</span>
              <span className={styles.settingDescription}>1.0.0</span>
            </div>
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Условия использования</span>
            </div>
            <IoChevronForward className={styles.settingArrow} />
          </div>

          <div className={styles.settingItem}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Политика конфиденциальности</span>
            </div>
            <IoChevronForward className={styles.settingArrow} />
          </div>
        </section>

        {/* Выход */}
        <section className={styles.section}>
          <button 
            className={styles.logoutButton}
            onClick={() => navigate('/login')}
          >
            Выйти из аккаунта
          </button>
        </section>
      </div>
    </div>
  );
};

export default Settings;
