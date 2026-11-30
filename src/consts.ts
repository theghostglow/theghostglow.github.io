export const SITE_TITLE = 'ghostglow';
export const SITE_AUTHOR = 'theghostglow';
export const SITE_DESCRIPTION = 'Notes on markets, building things, and everything in between.';

export const CATEGORIES = {
	quant: { label: 'Quant', description: 'Markets, models and maths.' },
	startups: { label: 'Startups', description: 'Notes on building products and companies.' },
	essays: { label: 'Essays', description: 'Personal writing and ideas.' },
} as const;

export type Category = keyof typeof CATEGORIES;
