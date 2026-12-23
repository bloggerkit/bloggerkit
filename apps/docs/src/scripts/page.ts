/**
 * Runs code on the first page and on every page the client router swaps in.
 *
 * @param setup Called for each page with a signal that aborts on the next navigation. Add listeners with it, so they
 * don't pile up.
 */
export function onPage(setup: (signal: AbortSignal) => void) {
	let controller: AbortController | undefined;
	document.addEventListener('astro:page-load', () => {
		controller?.abort();
		controller = new AbortController();
		setup(controller.signal);
	});
}

export function prefersReducedMotion(): boolean {
	return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
