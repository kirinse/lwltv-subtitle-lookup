import { describe, expect, it } from 'bun:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { resolveLocaleConfig, resolveLookupTarget } = require('./lwltv-subtitle-lookup.user.js');

describe('lwltv-subtitle-lookup userscript', () => {
	it('routes zh-TW/zh-HK/zh-Hant browsers to big5.lwltv.com and others to www.lwltv.com', () => {
		expect(resolveLocaleConfig('zh-TW').origin).toBe('https://big5.lwltv.com');
		expect(resolveLocaleConfig('zh-HK').origin).toBe('https://big5.lwltv.com');
		expect(resolveLocaleConfig('zh-Hant-TW').origin).toBe('https://big5.lwltv.com');
		expect(resolveLocaleConfig('zh-CN').origin).toBe('https://www.lwltv.com');
		expect(resolveLocaleConfig('en-US').origin).toBe('https://www.lwltv.com');
	});

	it('extracts exact Douban subject IDs', () => {
		const res = resolveLookupTarget(
			'https://movie.douban.com/subject/1292052/?from=showing',
			'',
			'zh-CN'
		);
		expect(res).toMatchObject({
			site: 'douban',
			query: '1292052',
			url: 'https://www.lwltv.com/search?q=1292052'
		});
	});

	it('extracts lowercase canonical IMDb IDs on desktop and mobile', () => {
		const desktop = resolveLookupTarget(
			'https://www.imdb.com/title/TT1160419/?ref_=nv_sr_srsg_0',
			'',
			'zh-TW'
		);
		expect(desktop).toMatchObject({
			site: 'imdb',
			query: 'tt1160419',
			url: 'https://big5.lwltv.com/search?q=tt1160419'
		});

		const mobile = resolveLookupTarget('https://m.imdb.com/title/tt0111161/', '', 'zh-CN');
		expect(mobile?.url).toBe('https://www.lwltv.com/search?q=tt0111161');
	});

	it('rebuilds canonical TMDB movie/tv URLs matching lwlTV search-id parsing', () => {
		const movie = resolveLookupTarget(
			'https://www.themoviedb.org/movie/693134-dune-part-two?language=zh-CN',
			'',
			'zh-CN'
		);
		expect(movie).toMatchObject({
			site: 'tmdb',
			query: 'https://www.themoviedb.org/movie/693134',
			url: 'https://www.lwltv.com/search?q=https%3A%2F%2Fwww.themoviedb.org%2Fmovie%2F693134'
		});

		const tv = resolveLookupTarget(
			'https://www.themoviedb.org/tv/1399-game-of-thrones',
			'',
			'zh-HK'
		);
		expect(tv).toMatchObject({
			site: 'tmdb',
			query: 'https://www.themoviedb.org/tv/1399',
			url: 'https://big5.lwltv.com/search?q=https%3A%2F%2Fwww.themoviedb.org%2Ftv%2F1399'
		});
	});

	it('falls back to cleaned movie title on Rotten Tomatoes', () => {
		const rt = resolveLookupTarget(
			'https://www.rottentomatoes.com/m/dune_part_two',
			'Dune: Part Two | Rotten Tomatoes',
			'en-US'
		);
		expect(rt).toMatchObject({
			site: 'rotten_tomatoes',
			query: 'Dune: Part Two',
			url: 'https://www.lwltv.com/search?q=Dune%3A%20Part%20Two'
		});
	});

	it('returns null for unsupported hosts or non-detail paths', () => {
		expect(resolveLookupTarget('https://movie.douban.com/top250', '', 'zh-CN')).toBeNull();
		expect(resolveLookupTarget('https://www.imdb.com/name/nm0000158/', '', 'zh-CN')).toBeNull();
		expect(resolveLookupTarget('https://evil.example/subject/1292052', '', 'zh-CN')).toBeNull();
		expect(resolveLookupTarget('not-a-url', '', 'zh-CN')).toBeNull();
	});
});
