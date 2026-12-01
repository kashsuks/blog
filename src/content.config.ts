import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
	// Post IDs come from the file path without the extension,
	// e.g. "hackathons/hack-the-north-2025" -> /hackathons/hack-the-north-2025/
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: image().optional(),
			category: z.string().optional(),
			// Drafts show up in `npm run dev` but are left out of the real site
			draft: z.boolean().optional(),
		}),
});

export const collections = { blog };
