import { Component, type ErrorInfo, type ReactNode } from 'react';

/**
 * 路由级错误边界（Z.53，参考 feok-sub 的 app/error.tsx / loading.tsx）
 *
 * 参考前端把加载态与异常态放在路由层，页面组件只管正常态。本站是
 * 单 App + ROUTES 映射表，没有文件式路由的 error.tsx 钩子，因此用一个
 * ErrorBoundary 包住每次路由切换渲染的页面：单个页面组件抛错时给出
 * 可读的错误卡片与重试入口，整站 React 树不会被一起卸载。
 * 由 App 传 key={路由key}，切页自动重置错误状态。
 */
interface Props { children: ReactNode }
interface State { error: Error | null }

export class RouteBoundary extends Component<Props, State> {
  /* 项目 tsconfig 不带 @types/react（CI typecheck 只拦 TS2304），
     这里显式声明 React 基类在运行时注入的成员，避免无类型时的 TS2339 噪音。 */
  declare props: Props;
  declare setState: (next: State) => void;
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[route] 页面渲染失败', error, info?.componentStack || '');
  }

  render() {
    if (this.state.error) {
      return (
        <div className="card" role="alert" style={{margin: '24px auto', maxWidth: '680px'}}>
          <h2>页面加载失败</h2>
          <div className="hint">{String(this.state.error.message || this.state.error)}</div>
          <div className="row end" style={{marginTop: '12px'}}>
            <button className="btn primary" onClick={() => this.setState({ error: null })}>重试</button>
            <button className="btn" onClick={() => location.reload()}>刷新页面</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
