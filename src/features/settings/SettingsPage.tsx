import React, { useState } from 'react';
import {
  Cloud,
  CloudUpload,
  HardDrive,
  LogIn,
  LogOut,
  Monitor,
  Moon,
  Sun,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { audioEngine } from '../../services/audioEngine';
import type { ThemePreference } from '../../types/workout';

const THEME_OPTIONS: { id: ThemePreference; label: string; icon: React.FC<{ size?: number }> }[] = [
  { id: 'light', label: 'Sáng', icon: Sun },
  { id: 'dark', label: 'Tối', icon: Moon },
  { id: 'system', label: 'Theo hệ thống', icon: Monitor },
];

export const SettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    storageMode,
    firebaseReady,
    user,
    setAuthModalOpen,
    logout,
    syncLocalToCloud,
  } = useApp();

  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncLocalToCloud();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Cài đặt & Tài khoản</h1>
          <p className="page-subtitle">
            Tùy chỉnh âm thanh giọng đọc, thời gian nghỉ chuyển bài mặc định, giao diện và đồng bộ
            Firebase.
          </p>
        </div>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Account & Firebase Sync */}
        <section className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 700 }}>
            Lưu trữ & Đồng bộ dữ liệu (Firebase)
          </h2>

          {storageMode === 'cloud' && user ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="badge badge-success">
                  <Cloud size={14} />
                  Đã kết nối Cloud Firestore
                </span>
                <strong>{user.email || user.displayName || user.uid}</strong>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleSync}
                  disabled={syncing}
                >
                  <CloudUpload size={15} />
                  <span>{syncing ? 'Đang đồng bộ...' : 'Đẩy dữ liệu cục bộ lên Cloud'}</span>
                </button>
                <button type="button" className="btn btn-danger-ghost btn-sm" onClick={logout}>
                  <LogOut size={15} />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 14,
              }}
            >
              <div>
                <span className="badge badge-rest-ex" style={{ marginBottom: 6 }}>
                  <HardDrive size={13} />
                  Đang lưu cục bộ trên trình duyệt
                </span>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {firebaseReady
                    ? 'Đăng nhập tài khoản Firebase để đồng bộ dữ liệu tập luyện trên nhiều thiết bị.'
                    : 'Điền cấu hình Firebase vào .env.local để bật đồng bộ Cloud Firestore (ứng dụng vẫn dùng đầy đủ mọi tính năng ở chế độ cục bộ).'}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setAuthModalOpen(true)}
              >
                <LogIn size={16} />
                <span>{firebaseReady ? 'Đăng nhập Firebase' : 'Hướng dẫn kết nối Firebase'}</span>
              </button>
            </div>
          )}
        </section>

        {/* Theme Settings */}
        <section className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 700 }}>
            Giao diện hiển thị
          </h2>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {THEME_OPTIONS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`btn ${settings.theme === id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => updateSettings({ theme: id })}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Workout Timing Defaults */}
        <section className="card">
          <h2 style={{ margin: '0 0 14px', fontSize: '1.05rem', fontWeight: 700 }}>
            Thông số mặc định buổi tập
          </h2>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="setting-rest-ex">Nghỉ chuyển giữa 2 bài tập mặc định (giây)</label>
              <div className="stepper-input">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() =>
                    updateSettings({
                      defaultRestBetweenExercises: Math.max(0, settings.defaultRestBetweenExercises - 5),
                    })
                  }
                >
                  −
                </button>
                <input
                  id="setting-rest-ex"
                  className="input"
                  type="number"
                  min={0}
                  max={300}
                  value={settings.defaultRestBetweenExercises}
                  onChange={(e) =>
                    updateSettings({
                      defaultRestBetweenExercises: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() =>
                    updateSettings({
                      defaultRestBetweenExercises: Math.min(300, settings.defaultRestBetweenExercises + 5),
                    })
                  }
                >
                  +
                </button>
              </div>
            </div>

            <div className="field">
              <label htmlFor="setting-get-ready">Thời gian chuẩn bị trước bài đầu tiên (giây)</label>
              <div className="stepper-input">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() =>
                    updateSettings({
                      getReadyDuration: Math.max(0, settings.getReadyDuration - 1),
                    })
                  }
                >
                  −
                </button>
                <input
                  id="setting-get-ready"
                  className="input"
                  type="number"
                  min={0}
                  max={30}
                  value={settings.getReadyDuration}
                  onChange={(e) =>
                    updateSettings({
                      getReadyDuration: Math.max(0, Math.min(30, Number(e.target.value) || 0)),
                    })
                  }
                />
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() =>
                    updateSettings({
                      getReadyDuration: Math.min(30, settings.getReadyDuration + 1),
                    })
                  }
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Audio & Speech Settings */}
        <section className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
              Giọng đọc & Âm thanh đếm ngược
            </h2>
            <button
              id="test-audio-btn"
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => audioEngine.testAudio()}
            >
              <Volume2 size={15} />
              <span>Nghe thử âm thanh</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, cursor: 'pointer' }}>
              <div>
                <div style={{ fontWeight: 600 }}>Giọng đọc tiếng Việt (Speech Synthesis)</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Đọc tên bài tập, báo chuyển Tập / Nghỉ và đếm ngược 3 - 2 - 1.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.voiceEnabled}
                onChange={(e) => updateSettings({ voiceEnabled: e.target.checked })}
                style={{ width: 20, height: 20 }}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, cursor: 'pointer' }}>
              <div>
                <div style={{ fontWeight: 600 }}>Tiếng tíc đếm ngược từng giây & chuông chuyển giai đoạn</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Phát tiếng tíc từng giây trong lúc Tập & Nghỉ và âm báo chuyển pha bằng Web Audio API.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.tickSoundEnabled}
                onChange={(e) => updateSettings({ tickSoundEnabled: e.target.checked })}
                style={{ width: 20, height: 20 }}
              />
            </label>

            <div className="field">
              <label htmlFor="setting-volume">
                Âm lượng ({Math.round(settings.volume * 100)}%)
              </label>
              <input
                id="setting-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.volume}
                onChange={(e) => updateSettings({ volume: Number(e.target.value) })}
                style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
