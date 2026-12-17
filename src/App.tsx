import React from 'react';
import { AppShell } from './components/Layout/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { AuthModal } from './features/auth/AuthModal';
import { ExercisesPage } from './features/exercises/ExercisesPage';
import { WorkoutPlayer } from './features/player/WorkoutPlayer';
import { SessionsPage } from './features/sessions/SessionsPage';
import { SettingsPage } from './features/settings/SettingsPage';
import { StatsPage } from './features/stats/StatsPage';

const AppContent: React.FC = () => {
  const { activeTab, activePlayerSession, closePlayer, dataLoading } = useApp();

  return (
    <>
      <AppShell>
        {dataLoading ? (
          <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
            Đang tải dữ liệu tập luyện...
          </div>
        ) : activeTab === 'sessions' ? (
          <SessionsPage />
        ) : activeTab === 'exercises' ? (
          <ExercisesPage />
        ) : activeTab === 'stats' ? (
          <StatsPage />
        ) : (
          <SettingsPage />
        )}
      </AppShell>

      {activePlayerSession && (
        <WorkoutPlayer session={activePlayerSession} onClose={closePlayer} />
      )}

      <AuthModal />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
