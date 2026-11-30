/** Deterministic kintsugi-style seams: jagged ribbons of uneven width that branch and taper. */
type Point = [x: number, y: number];

function random(seed: number) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Midpoint displacement between two points. */
function fracture(a: Point, b: Point, depth: number, rough: number, rnd: () => number): Point[] {
	if (depth === 0) return [a, b];
	const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
	const t = 0.35 + rnd() * 0.3;
	const shift = (rnd() - 0.5) * rough;
	const mid: Point = [a[0] + dx * t - dy * shift, a[1] + dy * t + dx * shift];
	return [
		...fracture(a, mid, depth - 1, rough, rnd).slice(0, -1),
		...fracture(mid, b, depth - 1, rough, rnd),
	];
}

/** Outline a line as a filled ribbon that thins towards its end. */
function ribbon(line: Point[], width: number, rnd: () => number): string {
	const left: Point[] = [];
	const right: Point[] = [];
	line.forEach(([x, y], i) => {
		const prev = line[Math.max(0, i - 1)];
		const next = line[Math.min(line.length - 1, i + 1)];
		const [dx, dy] = [next[0] - prev[0], next[1] - prev[1]];
		const length = Math.hypot(dx, dy) || 1;
		const taper = 1 - i / (line.length - 1);
		const half = (width / 2) * taper * (0.55 + rnd() * 0.75);
		left.push([x - (dy / length) * half, y + (dx / length) * half]);
		right.push([x + (dy / length) * half, y - (dx / length) * half]);
	});
	const outline = [...left, ...right.reverse()];
	return `M${outline.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

export function crack(seed: number, from: Point, to: Point, width: number, branches: number): string {
	const rnd = random(seed);
	const main = fracture(from, to, 5, 0.5, rnd);
	const paths = [ribbon(main, width, rnd)];
	const reach = Math.hypot(to[0] - from[0], to[1] - from[1]);

	for (let n = 0; n < branches; n++) {
		const at = Math.floor(main.length * (0.15 + (0.65 * (n + rnd() * 0.6)) / branches));
		const start = main[at];
		const ahead = main[Math.min(main.length - 1, at + 3)];
		const turn = (n % 2 ? 1 : -1) * (0.6 + rnd() * 0.5);
		const angle = Math.atan2(ahead[1] - start[1], ahead[0] - start[0]) + turn;
		const length = reach * (0.2 + rnd() * 0.22);
		const end: Point = [start[0] + Math.cos(angle) * length, start[1] + Math.sin(angle) * length];
		const branchWidth = width * (1 - at / main.length) * 0.75;
		paths.push(ribbon(fracture(start, end, 4, 0.5, rnd), branchWidth, rnd));
	}
	return paths.join('');
}
