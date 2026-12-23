/** The names of the WebMCP tools. */
export const webMcpToolNames = [
	'search_docs',
	'list_topics',
	'get_docs_index',
	'get_page_info',
	'read_page',
	'get_code_examples',
	'open_page',
	'open_adjacent_page',
	'scroll_to_heading',
	'set_theme',
	'get_site_info',
] as const;

export type WebMcpToolName = (typeof webMcpToolNames)[number];

/**
 * A tool that a page offers to in-browser AI agents.
 *
 * @see https://webmachinelearning.github.io/webmcp/
 */
export interface ModelContextTool {
	name: WebMcpToolName;
	title?: string;
	description: string;
	inputSchema?: object;
	execute: (input: Record<string, unknown>) => Promise<unknown>;
	annotations?: { readOnlyHint?: boolean };
}

/** The type of `document.modelContext`. */
export interface ModelContext {
	registerTool(tool: ModelContextTool): Promise<void> | void;
}
