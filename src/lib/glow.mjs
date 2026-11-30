/** Matches every mention of the blog's name or handle. */
export const GLOW = /((?:the)?ghostglow)/gi;

const SKIP = new Set(['code', 'pre', 'script', 'style']);

/** Rehype plugin: wrap each mention in post text with a glowing span. */
export function rehypeGlow() {
	const visit = (node) => {
		if (!node.children || SKIP.has(node.tagName)) return;
		if (node.properties?.className?.includes?.('katex')) return;
		node.children = node.children.flatMap((child) => {
			if (child.type !== 'text') {
				visit(child);
				return [child];
			}
			return child.value
				.split(GLOW)
				.filter(Boolean)
				.map((part) =>
					/^(?:the)?ghostglow$/i.test(part)
						? {
								type: 'element',
								tagName: 'span',
								properties: { className: ['glow'] },
								children: [{ type: 'text', value: part }],
							}
						: { type: 'text', value: part },
				);
		});
	};
	return visit;
}
