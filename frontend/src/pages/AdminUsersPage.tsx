import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../api/http';
import {
  deleteUser,
  getUser,
  getUsers,
  type UserDetail,
  type UserListItem,
} from '../api/userApi';
import { useAuth } from '../auth/useAuth';

function formatRole(role: string) {
  return role === 'ADMIN' ? 'Quản trị viên' : 'Người dùng';
}

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadUsers() {
    setIsLoading(true);
    setError(null);
    try {
      const nextUsers = await getUsers();
      setUsers(nextUsers);
    } catch (apiError) {
      setError(getApiErrorMessage(apiError));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleViewUser(id: string) {
    setError(null);
    setMessage(null);
    try {
      setSelectedUser(await getUser(id));
    } catch (apiError) {
      setError(getApiErrorMessage(apiError));
    }
  }

  async function handleDeleteUser(user: UserListItem) {
    const confirmed = window.confirm(
      `Xóa người dùng ${user.email}? Hành động này không thể hoàn tác.`,
    );
    if (!confirmed) {
      return;
    }

    setIsDeleting(user.id);
    setError(null);
    setMessage(null);
    try {
      await deleteUser(user.id);
      setUsers((current) => current.filter((item) => item.id !== user.id));
      if (selectedUser?.id === user.id) {
        setSelectedUser(null);
      }
      setMessage(`Đã xóa ${user.email} thành công.`);
    } catch (apiError) {
      setError(getApiErrorMessage(apiError));
    } finally {
      setIsDeleting(null);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  return (
    <div className="page-stack">
      <section className="page-header">
        <p className="eyebrow">Quản trị</p>
        <h1>Quản lý người dùng</h1>
        <p>Khu vực chỉ dành cho quản trị viên để xem và quản lý người dùng.</p>
      </section>
      {isLoading ? <p className="alert alert--info">Đang tải danh sách người dùng...</p> : null}
      {message ? <p className="alert alert--success">{message}</p> : null}
      {error ? <p className="alert alert--error">{error}</p> : null}
      <section className="table-panel">
        <table>
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Vai trò</th>
              <th>Hoạt động</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.email}>
                <td>{user.fullName}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-pill role-pill--${user.role.toLowerCase()}`}>
                    {formatRole(user.role)}
                  </span>
                </td>
                <td>
                  {user.activity.ownedProjects} dự án,{' '}
                  {user.activity.uploads} lượt tải lên
                </td>
                <td>
                  <div className="table-actions">
                    <button type="button" onClick={() => void handleViewUser(user.id)}>
                      Xem
                    </button>
                    <button
                      type="button"
                      className="danger-button"
                      disabled={
                        isDeleting === user.id || currentUser?.id === user.id
                      }
                      onClick={() => void handleDeleteUser(user)}
                    >
                      {isDeleting === user.id ? 'Đang xóa...' : 'Xóa'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!isLoading && !users.length ? (
              <tr>
                <td colSpan={5}>Không tìm thấy người dùng.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>

      {selectedUser ? (
        <section className="detail-panel">
          <div>
            <p className="eyebrow">Chi tiết người dùng</p>
            <h2>{selectedUser.fullName}</h2>
            <p>{selectedUser.email}</p>
          </div>
          <div className="detail-grid">
            <div>
              <strong>Vai trò</strong>
              <span>{formatRole(selectedUser.role)}</span>
            </div>
            <div>
              <strong>Dự án</strong>
              <span>{selectedUser.activity.ownedProjects}</span>
            </div>
            <div>
              <strong>Lượt tải lên</strong>
              <span>{selectedUser.activity.uploads}</span>
            </div>
            <div>
              <strong>Ngày tạo</strong>
              <span>{new Date(selectedUser.createdAt).toLocaleString()}</span>
            </div>
          </div>
          <div className="detail-grid detail-grid--wide">
            <div>
              <strong>Tệp tải lên gần đây</strong>
              {selectedUser.activity.recentUploads.length ? (
                <ul>
                  {selectedUser.activity.recentUploads.map((upload) => (
                    <li key={upload.id}>
                      {upload.fileName} - đã nhập {upload.importedRows} dòng
                    </li>
                  ))}
                </ul>
              ) : (
                <span>Chưa có hoạt động tải lên</span>
              )}
            </div>
            <div>
              <strong>Dự án gần đây</strong>
              {selectedUser.activity.recentProjects.length ? (
                <ul>
                  {selectedUser.activity.recentProjects.map((project) => (
                    <li key={project.id}>{project.name}</li>
                  ))}
                </ul>
              ) : (
                <span>Chưa có hoạt động dự án</span>
              )}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
