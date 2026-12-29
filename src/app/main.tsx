import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { yunamoRealCss } from '../html/yunamoRealCss';
import { ensureFingerprint } from './lib/fingerprintClient';

/* 2026-12-27 · 全站 UI 照 yunamo.com 现站重做（用户定：严格全站新采）。
   视觉权威层是 styles/yunamo.css（令牌/骨架/组件/逐页，按
   YUNAMO-UI-SPEC.md），最后加载。底座保留 captcha/oauth（功能组件层）
   + components/index/responsive（结构与通用类，legacy id/class 契约不动）。
   reverie/terra/liquid-glass/motion 四层撤下，文件保留，改回 import 即回滚。
   首页 hero 用仓库真源 yunamoRealCss（.noxc-yunamo 作用域），注入式加载。 */
import './styles/captcha.css';
import './styles/oauth.css';
import './styles/components.css';
import './styles/index.css';
import './styles/responsive.css';
import './styles/yunamo.css';

try {
  const heroStyle = document.createElement('style');
  heroStyle.id = 'noxc-yunamo-real';
  heroStyle.textContent = yunamoRealCss;
  document.head.appendChild(heroStyle);
} catch { /* 注入失败时首页 hero 回落到 yunamo.css 基础样式，功能不受影响 */ }

/* Z.147b · 指纹同步写入 Cookie，OAuth 跳转前一定就位 */
try { ensureFingerprint(); } catch { /* 隐私模式：注册限次自动降级为 IP 段 */ }

const host = document.getElementById('root');
if (!host) throw new Error('#root 挂载点缺失');

createRoot(host).render(
  <App />
);
