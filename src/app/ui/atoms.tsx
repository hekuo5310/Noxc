import { useState, type ReactNode } from 'react';

/**
 * 可复用 UI 原子（Z.53，参考 feok-sub 的 features/components/ui）
 *
 * 对应参考前端的 PageHeader / EmptyState / StatusDot / UserAvatar。
 * 本站已有 5 层 CSS 契约，这里**不新增 CSS、不引入依赖**：全部复用既有
 * page-head / page-title / page-sub / empty / badge / fqdn 等类名，
 * 只是把散落在各页 JSX 与 legacy innerHTML 里的重复结构收成组件。
 */
export function PageHeader({ title, description, eyebrow, actions }: {
  title: string; description?: string; eyebrow?: string; actions?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        {eyebrow ? <p className="page-sub" style={{marginBottom: '4px'}}>{eyebrow}</p> : null}
        <h1 className="page-title">{title}</h1>
        {description ? <p className="page-sub">{description}</p> : null}
      </div>
      {actions ? <div className="head-row">{actions}</div> : null}
    </div>
  );
}

export function EmptyState({ title, description, children }: {
  title: string; description?: string; children?: ReactNode;
}) {
  return (
    <div className="empty">
      <div>{title}</div>
      {description ? <div className="hint">{description}</div> : null}
      {children}
    </div>
  );
}

const TONE_BADGE: Record<string, string> = {
  ok: 'ok', danger: 'warn', warn: 'warn', info: 'inf', muted: '',
};

export function StatusDot({ tone = 'muted', children }: {
  tone?: 'ok' | 'danger' | 'warn' | 'info' | 'muted'; children?: ReactNode;
}) {
  const cls = TONE_BADGE[tone] || '';
  return <span className={cls ? `badge ${cls}` : 'badge'}>{children}</span>;
}

/** 头像：加载失败回落首字母，参考前端 UserAvatar 的行为，沿用本站类名 */
export function UserAvatar({ src = '', name = '', size = 32 }: {
  src?: string; name?: string; size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const initials = (name || '?').trim().slice(0, 2).toUpperCase();
  const style = { width: size + 'px', height: size + 'px', fontSize: Math.round(size * .4) + 'px' };
  if (src && !failed) {
    return <img className="top-av" src={src} alt={name} style={style}
                onError={() => setFailed(true)} />;
  }
  return <span className="top-av" style={style}>{initials}</span>;
}
