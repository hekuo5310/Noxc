/* Z.53 前端架构层统一出口：页面只从这里 import，不关心内部文件划分 */
export { UiProvider, useUi, SESSION_EVENT } from './UiProvider';
export type { UiValue, UiSession, UiUser, Lang, Theme } from './UiProvider';
export { PageHeader, EmptyState, StatusDot, UserAvatar } from './atoms';
export { WORKSPACE_NAV, ADMIN_NAV, NAV_GROUPS } from './navItems';
export type { NavItem } from './navItems';
export { RouteBoundary } from './RouteBoundary';
