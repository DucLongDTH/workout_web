import React, { useState } from 'react';
import { Cloud, Info, LogIn, UserPlus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    setAuthModalOpen,
    firebaseReady,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || password.length < 6) {
      setError('Vui lòng nhập email hợp lệ và mật khẩu tối thiểu 6 ký tự.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(email.trim(), password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đăng nhập bằng Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
      <div className="modal-panel" style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <h2 id="auth-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cloud size={19} style={{ color: 'var(--accent-primary)' }} />
            Đồng bộ Firebase Cloud
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {!firebaseReady ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: 'var(--accent-rest-ex-soft)',
                  color: 'var(--accent-rest-ex-text)',
                  fontSize: '0.88rem',
                  display: 'flex',
                  gap: 10,
                }}
              >
                <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Chưa cấu hình biến môi trường Firebase.</strong> Hiện tại ứng dụng đang
                  hoạt động ở chế độ lưu cục bộ (LocalStorage) để bạn dùng thử ngay lập tức.
                </div>
              </div>

              <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Để kết nối với Cloud Firestore & Firebase Auth:
                <ol style={{ margin: '8px 0 0', paddingLeft: 20 }}>
                  <li>Tạo Web App trong Firebase Console và bật Authentication + Cloud Firestore.</li>
                  <li>
                    Sao chép <code>.env.example</code> thành <code>.env.local</code> và điền các giá
                    trị <code>VITE_FIREBASE_*</code>.
                  </li>
                  <li>
                    Áp dụng quy tắc bảo mật từ tệp <code>firestore.rules</code> rồi khởi động lại
                    ứng dụng.
                  </li>
                </ol>
              </div>
            </div>
          ) : (
            <>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Đăng nhập để lưu danh sách bài tập, lịch sử tập hàng ngày và thống kê đồng bộ trên
                mọi thiết bị qua Cloud Firestore.
              </p>

              {error && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--accent-danger-soft)',
                    color: 'var(--accent-danger)',
                    fontSize: '0.84rem',
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', padding: '12px 16px' }}
                onClick={handleGoogle}
                disabled={loading}
              >
                Tiếp tục với tài khoản Google
              </button>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                }}
              >
                <span style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
                <span>hoặc bằng Email</span>
                <span style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="field">
                  <label htmlFor="auth-email">Email</label>
                  <input
                    id="auth-email"
                    className="input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ban@example.com"
                  />
                </div>
                <div className="field">
                  <label htmlFor="auth-password">Mật khẩu</label>
                  <input
                    id="auth-password"
                    className="input"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {mode === 'login' ? <LogIn size={16} /> : <UserPlus size={16} />}
                  <span>{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản mới'}</span>
                </button>
              </form>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setMode((m) => (m === 'login' ? 'signup' : 'login'));
                  setError(null);
                }}
              >
                {mode === 'login'
                  ? 'Chưa có tài khoản? Đăng ký ngay'
                  : 'Đã có tài khoản? Quay lại đăng nhập'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
