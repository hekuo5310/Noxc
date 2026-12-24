import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

/* Z.115 · 整个站回到 Uiverse Reverie 初版（b58c18d, 2026-11-15），
   「现在的所有元素」全部撤掉。

   站长口径：「把 miku 那张弄回来 而且你有一些还不是 reverie 版本的
   我不要现在的所有元素在」。上一轮 Z.114 只是把初版 reverie.css 叠在
   12 月那 5 层（shell / design-system / nodeloc-skin …）之上，用追加段
   硬压回初版色值；那些后期层、十几个注入式 <style>、#gl-aurora、
   全屏付回闸门 / 到期弹窗 / 进站广告浮层 / 风格 dataset / 动效暂停，
   全都是「现在的元素」，这一轮一个不留。

   现在逐字沿用 b58c18d 的 7 层 CSS 加载顺序：
     components.css → index.css → responsive.css → theme-terra.css
     → motion.css → liquid-glass.css → reverie.css（最后、唯一视觉权威）
   captcha.css / oauth.css 是 tdcap- / td-oauth- 前缀的独立功能组件层，
   不定义任何全站视觉，放在最前面只为保住滑块验证与 NodeLoc 登录。

   后期视觉层与运行时的源码 / 生成物全部留仓可查（feokFrontCss.ts、
   feokNav.ts、runtime.ts 的闸门函数、adSpotlight.ts、viewport.ts …），
   但主入口一个都不挂；服务端闸门仍在后端，功能与 43 条 API 未动。
   删掉本注释下 9 行 import、换回 Z.114 的 main.tsx 即一键回滚。 */
import './styles/captcha.css';
import './styles/oauth.css';
import './styles/components.css';
import './styles/index.css';
import './styles/responsive.css';
import './styles/theme-terra.css';
import './styles/motion.css';
import './styles/liquid-glass.css';
import './styles/reverie.css';

const host = document.getElementById('root');
if (!host) throw new Error('#root 挂载点缺失');

createRoot(host).render(
  <App />
);
