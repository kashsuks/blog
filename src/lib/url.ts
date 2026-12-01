/** Prefixes a site path with the configured `base`, so links work if the blog is served from a subpath. */
export function url(path: string): string {
	return import.meta.env.BASE_URL.replace(/\/$/, '') + path;
}
