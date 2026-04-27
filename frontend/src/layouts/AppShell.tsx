import type { PropsWithChildren } from 'react';

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="app-shell">
      <div className="app-shell__inner">
        <header className="app-shell__header">
          <div>
            <p className="app-shell__eyebrow">Giai đoạn 0</p>
            <h1 className="app-shell__title">
              Dashboard chỉ số kiểm thử P8
            </h1>
          </div>
          <p className="app-shell__summary">
            Khung monorepo cho dashboard chất lượng phần mềm có hỗ trợ AI.
            Các tính năng nghiệp vụ sẽ được phát triển ở sprint tiếp theo.
          </p>
        </header>
        <main className="app-shell__main">{children}</main>
      </div>
    </div>
  );
}
