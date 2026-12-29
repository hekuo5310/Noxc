/**
 * Z.120 · 英文模式残留中文补丁词典
 *
 * 站长反馈「彻底修复中英切换遗留问题 有些没翻译」。用真实构建产物 + Chromium
 * 把 25 条路由切到英文逐页扫过可见文本与 placeholder/title/aria-label，
 * 收集到 150 条仍为中文的唯一文案（多为 React JSX 把长句拆成多个文本节点、
 * 以及后来新增页面的动态提示）。这里逐条补齐译文，合并进 i18n 主词典；
 * scripts/z120-i18n-audit.py 会在 CI 里逐页复查「英文模式零中文残留」。
 *
 * 规则与 dict.en.ts 一致：key 必须是页面上的中文原文（trim 后精确匹配），
 * 长句整译优先，短词供 LONG_KEYS 子串消费。
 */
export const PATCH_DICT: Record<string, string> = {
  /* Z.147：侧栏风格入口、签到快捷卡与签到页入口的双语文案 */
  '风格设置 ↗': 'Appearance ↗',
  '签到': 'Check-in',
  '累计次数解锁域名': 'Unlock domains with check-ins',
  '界面风格设置': 'Appearance settings',
  '· 二级域名分发与 DNS 管理 ·': '· Subdomain registry & DNS management ·',
  '工作区': 'Workspace',
  '选择根域名': 'Choose a root domain',
  'SEUS DNS 权威服务器：': 'SEUS DNS authoritative servers: ',
  '订单': 'Order',
  '接入外部域名': 'Bring your own domain',
  '管理员 · 配额 0/55 · 0 个域名 · 0 条解析': 'Admin · quota 0/55 · 0 domains · 0 DNS records',
  'Used 0 / 55 个 · 管理员申请即时开通，可占用保留域名且不限数量':
    'Used 0 / 55 · Admin applications are activated instantly, reserved names allowed, no limit',
  '已使用 0 / 55 个 · 管理员申请即时开通，可占用保留域名且不限数量':
    'Used 0 / 55 · Admin applications are activated instantly, reserved names allowed, no limit',
  '能量支付': 'Energy payment',
  '订单号': 'Order ID',
  '注册入口已独立为单独页面：可先检查名称是否可用、查看 NL 价格，再提交申请。':
    'Registration now has its own page: check availability and the NL price before applying.',
  '/img/avatar/miku-headset.webp 或 https://...': '/img/avatar/miku-headset.webp or https://...',
  '共 0 个域名': '0 domains',
  '全部来源': 'All sources',
  '全部状态': 'All statuses',
  '免费注册 · AI 自动审核': 'Free registration · AI auto-review',
  '优惠券': 'Coupon',
  '邀请链接': 'Invite link',
  '公告': 'Announcements',
  'NL 是 NodeLoc 的能量单位。本站把域名注册接到 NodeLoc 官方「能量星球支付」接口，注册页下单、收银台付款、服务端确认后自动开通。':
    'NL is NodeLoc energy. Domain registration uses the official NodeLoc Energy Planet payment API: order on the registration page, pay at the checkout, and the server activates the domain after confirmation.',
  'NL 能量是什么？': 'What is NL energy?',
  'NodeLoc 能量（NL）': 'NodeLoc Energy (NL)',
  'Noxc 自己': 'Noxc itself',
  'PE 码': 'PE code',
  'V 码': 'V code',
  'V 码填这张券可永久化几个域名（1–50）。改这里才会改到券的数量。':
    'How many domains (1–50) a V code makes permanent. Change this to change the coupon quantity.',
  '· 完整文档': ' · Full documentation',
  '· 官方收银台': ' · Official checkout',
  '——单字域名只扣单字积分，正常域名只扣普通积分，两套余额、流水、退款互不相通；签到、奖励、兑换码只增加普通积分，单字积分由站长单独发放。持有数量受配额限制，管理员不限。':
    '— Single-character domains spend short-label points, normal domains spend regular points; balances, ledger and refunds are separate. Check-in, rewards and codes only add regular points; the owner grants short-label points separately. Quota applies, admins are exempt.',
  '——服务端再主动查单，确认订单号与金额一致才发货一次。':
    '— The server then queries the order itself and delivers once, only when the order ID and amount match.',
  '一次生成几张券，跟下面「每张券的数量」是两回事。':
    'How many coupons to generate at once; different from "quantity per coupon" below.',
  '也在站内自助完成。': 'Both are self-service on this site.',
  '付了钱为什么没开通？': 'Paid but no domain?',
  '付款确认后自动开通': 'Activated automatically after payment is confirmed',
  '付能量时在官方收银台登录即可，本站不会索要你的密码或个人令牌。':
    'Sign in at the official checkout when paying; this site never asks for your password or personal token.',
  '付费域名的订单和支付状态。': 'Orders and payment status for paid domains.',
  '价格在哪里改？': 'Where do I change the price?',
  '优惠': 'Discount',
  '优惠码': 'Coupon code',
  '你的广告会出现在推广位列表、首页推广卡与全站进站浮层上，带「广告推广」标识。':
    'Your ad appears in the slot list, the homepage ad card and the site-wide entry overlay, always labelled "Sponsored".',
  '你跳到': 'You are sent to ',
  '你还没有投放广告': 'You have no ads yet',
  '使用时间': 'Active period',
  '例如：V-XXXXXX / PE-XXXXXX': 'e.g. V-XXXXXX / PE-XXXXXX',
  '例如：abuse.meoy.top': 'e.g. abuse.meoy.top',
  '免费注册子域名，自行管理 DNS 记录。每个邮箱默认 5 个额度，管理员可在后台调整配额。':
    'Free subdomains with self-managed DNS records. Each email gets 5 slots by default; admins can adjust quotas in the panel.',
  '兑换优惠码': 'Redeem a coupon',
  '兑换优惠码来提升你的域名额度。': 'Redeem coupon codes to raise your domain quota.',
  '全部订单': 'All orders',
  '公告会显示在哪': 'Where announcements appear',
  '关联域名': 'Linked domain',
  '分享本站注册链接，让朋友也能领一个自己的域名。':
    'Share the sign-up link so friends can claim their own domain.',
  '创建时间': 'Created at',
  '到期自动暂停展示，弹窗要求续期；选择不续期即下架。':
    'Display pauses automatically on expiry, with a renewal prompt; choosing not to renew takes the ad down.',
  '券的数量': 'Coupon quantity',
  '前往 NodeLoc 支付': 'Go to NodeLoc payment',
  '单字积分与普通积分完全隔离': 'Short-label points are fully separate from regular points',
  '原生模式浏览器回到': 'In native mode the browser returns to ',
  '发帖、讨论、记录点什么': 'Post, discuss, jot something down',
  '发带签名的服务端异步通知。两者都先验签，但':
    ' sends a signed server callback. Both verify the signature, but ',
  '发货成功才把订单置为已完成；若名称被抢注或配额已满，走官方全额原路退款。':
    'The order is marked complete only after delivery; if the name is taken or the quota is full, the official full refund is issued.',
  '变动后余额': 'Balance after',
  '合作方接入': 'Partner access',
  '合计': 'Total',
  '回调地址必须和登记值逐字一致；state 用于防 CSRF，请自行校验。 本站只给出最小必要的只读资料，不会给出密码、会话或改域名的权限。':
    'The callback URL must match the registered value exactly; validate state to prevent CSRF. This site returns only the minimum read-only profile — never passwords, sessions or permission to change domains.',
  '图标（可选，留空显示域名首字母）': 'Icon (optional; shows the first letter when empty)',
  '在「DNS 解析」「DNS 服务器」标签里改记录与委派；续期在右侧「快捷操作」。':
    'Edit records and delegation under "DNS records" and "DNS servers"; renewal is in "Quick actions" on the right.',
  '在本页选后缀档位，进注册页填名称；站点生成唯一订单号，用 HMAC-SHA256 签名调用官方下单接口。':
    'Pick a suffix tier here, then enter a name on the registration page; the site creates a unique order ID and calls the official order API with an HMAC-SHA256 signature.',
  '域名单可点「检查支付」由服务端主动查单；付款成功但域名未开通可联系站长补发。历史转出单可点「申请退款」，在 NodeLoc 收银台付回等量能量，':
    'For domain orders click "Check payment" to let the server query the order; if paid but not activated, ask the owner to deliver manually. Old transfer-out orders can request a refund by paying the same energy back at the NodeLoc checkout, ',
  '域名后缀档位': 'Suffix tiers',
  '域名永久化与配额兑换码': 'Permanent domains and quota codes',
  '增加指定数量的注册配额。积分制度已取消，不再派发 DC 码。':
    'Adds a set number of registration slots. The points system is retired; DC codes are no longer issued.',
  '多条广告每 10 秒轮流展示，进入站点展示一轮后收成常驻角标，随时可点开；':
    'Multiple ads rotate every 10 seconds; after one round on entry they collapse into a persistent corner badge you can reopen anytime; ',
  '天': ' days',
  '如发现本站分配的域名被用于钓鱼、恶意程序、垃圾邮件等违规用途，可提交举报，管理员会尽快核查处理。':
    'If a domain issued by this site is used for phishing, malware, spam or other abuse, submit a report and an admin will review it promptly.',
  '官方收银台用能量付款，订单 30 分钟未付自动过期。':
    'Pay with energy at the official checkout; unpaid orders expire after 30 minutes.',
  '官方收银台，能量立即扣除；': 'Official checkout, energy deducted immediately; ',
  '已兑换的优惠码': 'Redeemed coupons',
  '已用 0': 'Used 0',
  '广告推广': 'Sponsored',
  '广告推广位': 'Ad slot',
  '广告管理': 'Ad management',
  '开通广告位 →': 'Open an ad slot →',
  '当前价格：本站域名免费注册，提交后由 AI 自动审核、通过即开通 · fj.kg 限时免费至 12/25 23:59 UTC':
    'Current price: our own domains are free with AI auto-review and instant activation · fj.kg free until 12/25 23:59 UTC',
  '当前公告': 'Current announcement',
  '待补付欠单': 'Outstanding balance due',
  '快捷操作': 'Quick actions',
  '我的广告': 'My ads',
  '才原额返还；卡在待处理的订单可点「撤销」。':
    ' is the full amount refunded; stuck orders can be cancelled with "Revoke".',
  '才开通域名；中途关掉页面可回来点「检查支付」。':
    ' is the domain activated; if you close the page, come back and click "Check payment".',
  '把指定数量的域名变为': 'Turn a chosen number of domains into ',
  '推广位列表': 'Ad slot list',
  '推广位暂未开放': 'Ad slots are not open yet',
  '数据库泄露即等于密钥泄露': 'a database leak is a key leak',
  '新广告推广位': 'New ad slot',
  '无': 'None',
  '暂无公告。站长在后台设置后会显示在这里。':
    'No announcements yet. They appear here once the owner sets one in the panel.',
  '有效期（天，留空长期）': 'Valid for (days; blank = forever)',
  '服务端查单确认后': 'After the server confirms the order',
  '服务端验签 + 主动查单确认后': 'After server-side signature check + active order query',
  '本站域名免费注册 · AI 自动审核通过后立即开通':
    'Our domains are free · activated immediately after AI auto-review',
  '本站域名按个计费、无年费，订单不设期限；下表只显示你账号最近 30 条能量订单。':
    'Our domains are billed per domain with no annual fee and no order term; the table shows your 30 most recent energy orders.',
  '本站暂未开启邀请奖励，因此不展示邀请数、NL 奖励和邀请记录；链接可正常用于注册。':
    'Invite rewards are disabled, so invite counts, NL rewards and invite history are hidden; the link still works for sign-up.',
  '本站暂未开启邀请奖励，暂无邀请记录。': 'Invite rewards are disabled; no invite history.',
  '本站自有域名': 'Our own domains',
  '条在投': ' active',
  '查询 noxc.uk / fj.kg / awa.bz 下二级子域名的注册状态（可在下方切换根域名）':
    'Check second-level name availability under noxc.uk / fj.kg / awa.bz (switch the root below)',
  '此页内容与每页顶部的公告横幅来自同一处（/api/config 的 announcement）， 不会出现「页面里一条、横幅里另一条」。管理员在「站点设置 → 站点公告」修改后， 当前已打开的页面会立即更新，无需刷新。':
    'This page and the top announcement banner share one source (/api/config announcement), so they never disagree. When an admin edits "Site Settings → Announcement", open pages update immediately without a refresh.',
  '此页只显示兑换记录；兑换请到「域名永久化」页，输入 V / PE / 折扣码。':
    'This page lists redemptions only; redeem on the "Permanent domains" page with a V / PE / discount code.',
  '每张券 · 可永久化域名数': 'Per coupon · domains made permanent',
  '每月 500 能量（NL），30 天一期 · 上传 Logo 与文案即可上线':
    '500 energy (NL) per month, 30 days per term · upload a logo and copy to go live',
  '注册域名与网页完全同规则：暂停申请、保留名、NL 专售、配额、积分池、AI 审核与审计全部复用同一段代码； 唯一区别是不需要滑块验证。审计会写明是哪把 key 代注册的。':
    'API registration follows the exact same rules as the web: pauses, reserved names, NL-only roots, quota, point pools, AI review and audit all reuse the same code; the only difference is no slider captcha. The audit log names the key that registered the domain.',
  '注册数量受账号配额限制。': 'Registration count is limited by your account quota.',
  '浏览器回跳不算到账，': 'A browser redirect is not proof of payment, ',
  '浏览器跳转不是到账凭证。点订单里的「检查支付」，服务端会主动查单；仍卡住可提交工单，站长可在后台一键补发域名。':
    'A browser redirect is not proof of payment. Click "Check payment" in the order so the server queries it; if still stuck, open a ticket and the owner can deliver the domain with one click.',
  '滥用举报 · 管理': 'Abuse report · management',
  '点「编辑」可直接改': 'Click "Edit" to change it directly',
  '生成张数': 'Number of codes',
  '由后台审核；': 'Reviewed by the admin; ',
  '申请无限配额': 'Apply for unlimited quota',
  '留空「允许来源」= 不限制浏览器来源；不带 Origin 头的服务端调用始终放行。每个账号最多 10 把有效密钥。':
    'Blank "Allowed origins" = no browser-origin restriction; server calls without an Origin header are always allowed. Up to 10 active keys per account.',
  '的 OAuth 授权服务，不是 NodeLoc / GitHub 登录。 应用由站长在「站点设置 → Noxc OAuth 应用」登记并给你 client_id / client_secret； 用户在本站确认授权后，你的站点拿授权码换 token，再用 token 读用户资料。':
    "'s OAuth authorization service, not NodeLoc / GitHub sign-in. The owner registers your app under \"Site Settings → Noxc OAuth Apps\" and gives you a client_id / client_secret; after the user consents here, your site exchanges the code for a token and reads the profile with it.",
  '（全只读）· PKCE S256 强制 · 授权码 5 分钟一次性 · 自动发现':
    ' (read-only) · PKCE S256 required · authorization code single-use for 5 minutes · auto-discovery',
  '确认后跳转': 'Redirect after confirmation',
  '积分按站点当前规则实时计算：确认页会显示本次消耗，签到地显示每日奖励与初始积分。':
    'Points follow the live site rules: the confirmation page shows the cost, the check-in page shows daily rewards and starting points.',
  '站点公告由站长在后台设置，全站每个页面顶部同步显示。':
    'The owner sets the announcement in the panel; it appears at the top of every page.',
  '站点设置 →「域名价格（NL / 个）」，只收正整数；本页档位与注册页、下单、查单共用同一份判定。':
    'Site Settings → "Domain price (NL / domain)", positive integers only; this page, registration, ordering and order queries share the same rule.',
  '等为系统保留名称，普通用户不可申请。': ' etc. are reserved names; regular users cannot apply for them.',
  '结算币种': 'Settlement currency',
  '绝不凭通知直接开通': 'Never activate from a notification alone',
  '绝不能写进浏览器 JS、HTML 或公开仓库 —— 拿到 key 的人就能以你的账号注册域名。 明文存库是为了让你随时能回来复制，因此':
    'never put it in browser JS, HTML or a public repo — anyone with the key can register domains as you. Plaintext storage lets you copy it again later, so ',
  '订单将在 30 分钟后过期': 'The order expires in 30 minutes',
  '载入档位中…': 'Loading tiers…',
  '还没有余额流水': 'No balance history yet',
  '还没有兑换过优惠码': 'No coupons redeemed yet',
  '还没有广告，抢第一个位置吧': 'No ads yet — claim the first slot',
  '还没有订单': 'No orders yet',
  '这是': 'This is ',
  '邀请': 'Invite',
  '邀请朋友': 'Invite friends',
  '邀请记录': 'Invite history',
  '配额申请': 'Quota requests',
  '释放后该域名及其全部 DNS 记录会一并删除，名称可被他人重新申请，不可恢复。':
    'Releasing deletes the domain and all its DNS records; the name can be claimed by someone else and cannot be recovered.',
  '阅读文档': 'Read the docs',
  '需要 NodeLoc 账号吗？': 'Do I need a NodeLoc account?',
  '（V 码 = 可永久化域名数、PE 码 = 增加配额数）、总使用量、已用量、有效期与备注，不用删了重发。':
    ' (V code = permanent-domain count, PE code = quota increase), total uses, used count, validity and note — no need to delete and reissue.',
  /* Z.147：/energy 页 <b> 之后的文本节点，英文模式下曾整段漏译 */
  '，通过即开通；zerexa 合作域名按合作方限时价另计，仍需 NL 兑换。':
    ', activated on approval; zerexa partner domains are billed at the partner promotional price and still require NL redemption.',
  '（Z.106，通过即开通）；zerexa 合作域名按合作方限时价另计，仍需 NL 兑换。':
    ' (Z.106, activated on approval); zerexa partner domains are billed at the partner promotional price and still require NL redemption.',
  '：输入前缀后点「提交注册」，通过后立即开通，不需要 10 NL、不扣积分；合作方域名（fj.kg / awa.bz / 3fmc …）按合作方限时价另计。':
    ': enter a prefix and click "Submit"; it activates on approval with no 10 NL charge and no points spent. Partner domains (fj.kg / awa.bz / 3fmc …) use the partner promotional price.',
  '；一旦怀疑外泄，请立刻「撤销」再新建一把。':
    '; if you suspect a leak, "Revoke" immediately and create a new one.',
  '；易支付模式由 NodeLoc 向': '; in epay mode NodeLoc sends ',
  '广告推广位': 'Ad slot',
  '概览': 'Overview',
  '我的域名': 'My domains',
  '搜索域名': 'Search domains',
  '需要处理': 'Needs attention',
  '暂无域名': 'No domains yet',
  '新建子域名': 'New subdomain',
  '配额不限': 'Unlimited quota',
  '条记录': 'records',
  '返回网站': 'Back to site',
  '域名详情': 'Domain details',
  '进入控制台': 'Open console',
  '查看与管理全部域名': 'View and manage all domains',
  '申请新的子域名': 'Apply for a new subdomain',
  '积分兑换永久有效': 'Redeem points for permanent validity',
  '查询域名状态': 'Check domain status',
  '社区讨论与互助': 'Community discussion and help',
  '看看大家建了什么': 'See what others built',
  '名下全部域名': 'All your domains',
  '全部解析记录': 'All DNS records',
  '积分余额': 'Points balance',
  '等待审核的申请': 'Applications awaiting review',
  '还没有账号？': 'No account yet? ',
  '注册账号': 'Create account',
  '续费': 'Renew',
  '更多操作': 'More actions',
  '复制域名': 'Copy domain',
  '打开站点': 'Open site',
  '正常 · 已同步': 'Active · Synced',
  '条 DNS 记录': 'DNS records',
  '根域名': 'Root domain',
  '创建于': 'Created',
  '到期': 'Expires',
  '永久有效': 'Permanent',
  '登录即代表同意': 'By logging in you agree to the ',
  '本站不会以任何理由索要你的密码': 'We will never ask for your password',
  '点号之后，一切就绪': 'Everything after the dot',
  '准备好开始了吗？': 'Ready to explore?',
  '你的域名': 'Your domain',
  '给你的项目': 'Give your project',
  '一个': 'a ',
  '专属域名。': 'domain of its own.',
  '为个人网站、演示或开源项目选一个名字，自助管理 DNS，连接你已经在用的主机。': 'Pick a name for your site, demo or open-source project, manage DNS yourself, and point it at the host you already use.',
  '免费': 'Free',
  '/ 个 · AI 自动审核即时开通': ' / each · AI-reviewed, instant activation',
  '/ 个 · NodeLoc 能量支付': ' / each · NodeLoc energy payment',
  '给下一个灵感，留一个位置': 'Save a spot for your next idea',
  '示例域名 · 点此试试': 'Sample domain · try it',
  '查询可用性': 'Check availability',
  '试试：': 'Try:',
  '探索更多可能': 'Explore more',
  '暂停动效': 'Pause motion',
  '需要帮助？加入 Telegram': 'Need help? Join Telegram',
  '共': '',
  '个域名': 'domains',
  '域名列表': 'Domain list',
  '先注册一个': 'Register one first',
  '当前操作域名：': 'Current domain: ',
  '。要操作其它域名请用左侧域名列表切换，切换后概览、DNS 记录、NS 委派与展示设置会一起更新；验证记录默认写在这条域名所属的根域名下（如 ': '. Switch domains from the list on the left; overview, DNS records, NS delegation and showcase settings update together. Verification records are written under this domain root (e.g. ',
  '示例域名 · 点击试试': 'Sample domain · try it',
  '申请纪录': 'Applications',
  '在搜索框中试试': 'Try in the search box',
  '免费额度': 'Free quota',
  '个 / 邮箱': 'per mailbox',
};
