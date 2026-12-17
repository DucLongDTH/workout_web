import React from 'react';
import {
  BarChart3,
  CalendarCheck2,
  Cloud,
  Dumbbell,
  Flame,
  HardDrive,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { useApp, type ActiveTab } from '../../context/AppContext';

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.FC<{ size?: number }> }[] = [
  { id: 'sessions', label: 'Buổi tập', icon: CalendarCheck2 },
  { id: 'exercises', label: 'Bài tập', icon: Dumbbell },
  { id: 'stats', label: 'Thống kê', icon: BarChart3 },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeTab,
    setActiveTab,
    resolvedTheme,
    toggleQuickTheme,
    storageMode,
    user,
    setAuthModalOpen,
    toastMessage,
  } = useApp();

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="app-sidebar" aria-label="Điều hướng chính">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <Flame size={21} strokeWidth={2.5} />
          </div>
          <div>
            <div className="brand-title">FitPulse</div>
            <div className="brand-subtitle">Tập tại nhà mỗi ngày</div>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              id={`nav-${id}`}
              type="button"
              className={`nav-item ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sync-pill"
            onClick={() => (storageMode === 'cloud' ? setActiveTab('settings') : setAuthModalOpen(true))}
            title={
              storageMode === 'cloud'
                ? 'Đang đồng bộ Cloud Firestore'
                : 'Đang lưu cục bộ — bấm để kết nối Firebase'
            }
          >
            <span className={`sync-dot ${storageMode}`} />
            {storageMode === 'cloud' ? <Cloud size={15} /> : <HardDrive size={15} />}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {storageMode === 'cloud' ? user?.email || 'Firebase Cloud' : 'Lưu cục bộ (Đăng nhập)'}
            </span>
          </button>

          <button
            id="theme-toggle-desktop"
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'space-between' }}
            onClick={toggleQuickTheme}
          >
            <span>{resolvedTheme === 'dark' ? 'Giao diện Tối' : 'Giao diện Sáng'}</span>
            {resolvedTheme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="mobile-topbar">
        <div className="brand-lockup" style={{ padding: 0 }}>
          <div className="brand-mark" style={{ width: 32, height: 32, borderRadius: 10 }}>
            <Flame size={17} strokeWidth={2.5} />
          </div>
          <div className="brand-title" style={{ fontSize: '1.05rem' }}>
            FitPulse
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={() => (storageMode === 'cloud' ? setActiveTab('settings') : setAuthModalOpen(true))}
          >
            <span className={`sync-dot ${storageMode}`} />
            <span>{storageMode === 'cloud' ? 'Cloud' : 'Cục bộ'}</span>
          </button>
          <button
            id="theme-toggle-mobile"
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={toggleQuickTheme}
            aria-label="Chuyển đổi giao diện Sáng/Tối"
          >
            {resolvedTheme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>

      {/* Main Page View */}
      <main className="app-main">{children}</main>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottom-nav" aria-label="Điều hướng di động">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`mobile-nav-${id}`}
            type="button"
            className={`mobile-nav-btn ${activeTab === id ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
};
