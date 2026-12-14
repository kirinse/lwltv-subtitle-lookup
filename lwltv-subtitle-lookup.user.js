// ==UserScript==
// @name         lwlTV 一键查中文字幕（豆瓣 / IMDb / TMDB / 烂番茄）
// @name:zh-TW   lwlTV 一鍵查繁中字幕（豆瓣 / IMDb / TMDB / Rotten Tomatoes）
// @name:en      lwlTV Chinese Subtitle Lookup (Douban / IMDb / TMDB / Rotten Tomatoes)
// @namespace    https://www.lwltv.com/
// @version      1.0.0
// @description  在豆瓣电影、IMDb、TMDB、烂番茄条目页一键直达 lwlTV 查找中文字幕/双语字幕（支持 IMDb/豆瓣/TMDB ID 精确直达，繁中浏览器自动跳转 big5.lwltv.com，纯本地 DOM 注入、零追踪零后台请求）。
// @description:zh-TW 在豆瓣電影、IMDb、TMDB、Rotten Tomatoes 條目頁一鍵直達 lwlTV 查詢繁體中文字幕/雙語字幕（支援 ID 精確直達，繁中瀏覽器自動前往 big5.lwltv.com，零追蹤零背景請求）。
// @description:en One-click button on Douban, IMDb, TMDB, and Rotten Tomatoes pages to search Chinese & bilingual subtitles on lwlTV (exact ID lookup, zero tracking, zero background requests).
// @author       lwlTV
// @license      MIT
// @homepageURL  https://github.com/kirinse/lwltv-subtitle-lookup
// @supportURL   https://github.com/kirinse/lwltv-subtitle-lookup/issues
// @downloadURL  https://raw.githubusercontent.com/kirinse/lwltv-subtitle-lookup/main/lwltv-subtitle-lookup.user.js
// @updateURL    https://raw.githubusercontent.com/kirinse/lwltv-subtitle-lookup/main/lwltv-subtitle-lookup.user.js
// @match        https://movie.douban.com/subject/*
// @match        https://www.imdb.com/title/tt*
// @match        https://m.imdb.com/title/tt*
// @match        https://www.themoviedb.org/movie/*
// @match        https://www.themoviedb.org/tv/*
// @match        https://www.rottentomatoes.com/m/*
// @match        https://www.rottentomatoes.com/tv/*
// @icon         https://www.lwltv.com/favicon.ico
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
	'use strict';

	const BTN_ATTR = 'data-lwltv-lookup-btn';
	const HANT_LANG_RE = /^zh-(?:tw|hk|mo|hant)\b/i;

	/**
	 * 根据浏览器语言决定目标域与按钮文案（港台/繁中自动走 big5.lwltv.com）。
	 * @param {string} [lang]
	 */
	function resolveLocaleConfig(lang) {
		const isHant = HANT_LANG_RE.test((lang || '').trim());
		return isHant
			? {
					origin: 'https://big5.lwltv.com',
					label: '在 lwlTV 查繁中字幕',
					title: '前往 big5.lwltv.com 精確搜尋繁體中文與雙語字幕'
				}
			: {
					origin: 'https://www.lwltv.com',
					label: '在 lwlTV 查中文字幕',
					title: '前往 www.lwltv.com 精确搜索中文字幕与双语字幕'
				};
	}

	/**
	 * 从当前页面 URL（与可选标题）解析 lwlTV `/search?q=` 精确查询目标。
	 * - 豆瓣：纯数字 ID（5~10 位可触发精确直达）
	 * - IMDb：小写 tt<6~10 位>
	 * - TMDB：规范化 URL `https://www.themoviedb.org/(movie|tv)/<id>`
	 * - 烂番茄：片名文本检索
	 *
	 * @param {string} rawHref
	 * @param {string} [titleFallback]
	 * @param {string} [lang]
	 */
	function resolveLookupTarget(rawHref, titleFallback, lang) {
		let u;
		try {
			u = new URL(rawHref);
		} catch {
			return null;
		}
		const host = u.hostname.toLowerCase();
		const locale = resolveLocaleConfig(lang);
		let query = null;
		let site = null;

		if (host === 'movie.douban.com') {
			const m = /^\/subject\/(\d{5,10})(?:\/|$)/.exec(u.pathname);
			if (m) {
				query = m[1];
				site = 'douban';
			}
		} else if (host === 'www.imdb.com' || host === 'm.imdb.com') {
			const m = /^\/title\/(tt\d{6,10})(?:\/|$)/i.exec(u.pathname);
			if (m) {
				query = m[1].toLowerCase();
				site = 'imdb';
			}
		} else if (host === 'www.themoviedb.org' || host === 'themoviedb.org') {
			const m = /^\/(movie|tv)\/(\d{1,10})(?:-|\/|$)/.exec(u.pathname);
			if (m) {
				query = `https://www.themoviedb.org/${m[1]}/${m[2]}`;
				site = 'tmdb';
			}
		} else if (host === 'www.rottentomatoes.com') {
			if (/^\/(m|tv)\/[^/]+/.test(u.pathname)) {
				const clean = (titleFallback || '')
					.replace(/\s*\|\s*Rotten Tomatoes.*$/i, '')
					.replace(/\s*-\s*Rotten Tomatoes.*$/i, '')
					.trim();
				if (clean) {
					query = clean;
					site = 'rotten_tomatoes';
				}
			}
		}

		if (!query || !site) return null;
		return {
			site,
			query,
			url: `${locale.origin}/search?q=${encodeURIComponent(query)}`,
			label: locale.label,
			title: locale.title
		};
	}

	// 支持 Node/Bun 单元测试导入，不在浏览器全局暴露多余符号
	if (typeof module !== 'undefined' && module.exports) {
		module.exports = { resolveLocaleConfig, resolveLookupTarget };
		return;
	}

	if (typeof document === 'undefined' || typeof window === 'undefined') return;

	function createButton(target) {
		const a = document.createElement('a');
		a.setAttribute(BTN_ATTR, '1');
		a.href = target.url;
		a.target = '_blank';
		a.rel = 'noopener noreferrer';
		a.title = target.title;
		a.textContent = target.label;
		Object.assign(a.style, {
			display: 'inline-flex',
			alignItems: 'center',
			gap: '6px',
			marginLeft: '10px',
			padding: '4px 10px',
			borderRadius: '999px',
			background: '#111827',
			color: '#f9fafb',
			border: '1px solid rgba(255,255,255,0.18)',
			fontSize: '12px',
			fontWeight: '600',
			lineHeight: '1.4',
			textDecoration: 'none',
			verticalAlign: 'middle',
			cursor: 'pointer',
			whiteSpace: 'nowrap',
			boxShadow: '0 1px 2px rgba(0,0,0,0.12)'
		});
		a.addEventListener('mouseenter', () => {
			a.style.background = '#2563eb';
		});
		a.addEventListener('mouseleave', () => {
			a.style.background = '#111827';
		});
		return a;
	}

	function findAnchor(site) {
		if (site === 'douban') {
			return document.querySelector('#content h1') || document.querySelector('h1');
		}
		if (site === 'imdb') {
			return (
				document.querySelector('[data-testid="hero__pageTitle"]') || document.querySelector('h1')
			);
		}
		if (site === 'tmdb') {
			return document.querySelector('.title h2') || document.querySelector('h2');
		}
		if (site === 'rotten_tomatoes') {
			return (
				document.querySelector('rt-text[slot="title"]') ||
				document.querySelector('h1[slot="title"]') ||
				document.querySelector('h1')
			);
		}
		return null;
	}

	function inject() {
		if (document.querySelector(`[${BTN_ATTR}="1"]`)) return;
		const titleEl =
			document.querySelector('rt-text[slot="title"]') ||
			document.querySelector('h1[slot="title"]') ||
			document.querySelector('h1');
		const titleFallback = titleEl ? titleEl.textContent : document.title;
		const target = resolveLookupTarget(
			window.location.href,
			titleFallback,
			navigator.language || ''
		);
		if (!target) return;
		const anchor = findAnchor(target.site);
		if (!anchor) return;
		anchor.appendChild(createButton(target));
	}

	inject();
	// 适配 IMDb / Rotten Tomatoes 等前端路由延迟渲染，轻量观察并在挂载成功后立刻断开
	if (!document.querySelector(`[${BTN_ATTR}="1"]`) && document.body) {
		const observer = new MutationObserver(() => {
			inject();
			if (document.querySelector(`[${BTN_ATTR}="1"]`)) {
				observer.disconnect();
			}
		});
		observer.observe(document.body, { childList: true, subtree: true });
		window.setTimeout(() => observer.disconnect(), 8000);
	}
})();
