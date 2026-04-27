import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/http';
import { useAuth } from '../auth/useAuth';
import type { UserRole } from '../types';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState<UserRole>('USER');
  const [email, setEmail] = useState('user@p8.local');
  const [password, setPassword] = useState('password123');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ??
    '/dashboard';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await login({ email, password, role });
      navigate(from, { replace: true });
    } catch (apiError) {
      setError(getApiErrorMessage(apiError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <p className="eyebrow">Bảng điều khiển P8</p>
        <h1>Đăng nhập</h1>
        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Mật khẩu
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <fieldset>
            <legend>Điền nhanh</legend>
            <div className="segmented-control">
              <button
                type="button"
                className={role === 'USER' ? 'is-selected' : ''}
                onClick={() => {
                  setRole('USER');
                  setEmail('user@p8.local');
                  setPassword('password123');
                }}
              >
                Người dùng
              </button>
              <button
                type="button"
                className={role === 'ADMIN' ? 'is-selected' : ''}
                onClick={() => {
                  setRole('ADMIN');
                  setEmail('admin@p8.local');
                  setPassword('change-me');
                }}
              >
                Quản trị
              </button>
            </div>
          </fieldset>
          {error ? <p className="alert alert--error">{error}</p> : null}
          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
        <p className="auth-switch">
          Chưa có tài khoản? <Link to="/register">Đăng ký tài khoản người dùng</Link>
        </p>
      </section>
    </main>
  );
}
