/**
 * Z.97 · 前端推倒重来：唯一入口。
 *
 * 旧的多层注入式皮肤（shell / design-system / nodeloc-skin / liquidGlass /
 * feok / blueOrbit / forceDark / glisse / pfs / uiStyleBridge … 共十余层）
 * 全部移除。现在只有一套设计令牌、单一样式入口（newui/style.css，
 * 由 newui/App 引入），组件自己管自己的外观，不依赖加载顺序与 !important。
 *
 * 后端一概不动：Worker + Hono + D1、43 条开放 API、/api/* 契约照旧；
 * 欠能量闸门与 iPad 分屏宽度自愈仍挂在 React 之外，全站生效。
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './newui/App';
import { mountEnergyDebtGate } from './lib/runtime';
import { mountViewportRuntime } from './lib/viewport';

const host = document.getElementById('root');
if (!host) throw new Error('#root 挂载点缺失');

createRoot(host).render(<App />);

/* 欠能量账号的全屏付回闸门：挂在 React 之外，任何页面都生效。
   服务端同时拦功能 API，删掉这一层也绕不过去。 */
void mountEnergyDebtGate();

/* Z.54：导航级进场隔离 + iPad Safari 分屏宽度自愈，全局只挂一次。 */
void mountViewportRuntime();
