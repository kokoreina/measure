import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

const userNavigation = [
  { label: 'Tổng quan', path: '/dashboard' },
  { label: 'Phân tích AI', path: '/ai-analysis' },
];

function formatRole(role: string | undefined) {
  if (role === 'ADMIN') {
    return 'Quản trị viên';
  }
  if (role === 'USER') {
    return 'Người dùng';
  }
  return '';
}

export function MainLayout() {
  const { user, logout } = useAuth();
  const navigation =
    user?.role === 'ADMIN'
      ? [...userNavigation, { label: 'Quản lý người dùng', path: '/admin/users' }]
      : userNavigation;

  return (
    <div className="main-layout">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span>P8</span>
          <div>
            <strong>Chỉ số kiểm thử</strong>
            <small>Bảng chất lượng</small>
          </div>
        </div>
        <nav className="sidebar__nav" aria-label="Điều hướng chính">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? 'sidebar__link sidebar__link--active' : 'sidebar__link'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="workspace">
        <header className="topbar topbar--simple">
          <div className="topbar__user">
            <div>
              <strong>{user?.fullName}</strong>
              <span>{formatRole(user?.role)}</span>
            </div>
            <button type="button" onClick={logout}>
              Đăng xuất
            </button>
          </div>
        </header>
        <main className="workspace__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
