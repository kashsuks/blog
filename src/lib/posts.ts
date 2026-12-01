import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** All posts that should be on the site, newest first. Drafts only appear in dev. */
export async function getPosts(): Promise<Post[]> {
	const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Groups posts by category, with categories in alphabetical order. */
export function groupByCategory(posts: Post[]): [string, Post[]][] {
	const groups = new Map<string, Post[]>();
	for (const post of posts) {
		const category = post.data.category || 'General';
		groups.set(category, [...(groups.get(category) ?? []), post]);
	}
	return [...groups.entries()].sort(([a], [b]) => {
		if (a === 'General') return 1;
		if (b === 'General') return -1;
		return a.localeCompare(b);
	});
}
