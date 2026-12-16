import type { HelperOptions } from 'handlebars/runtime';
import { describeValue } from '../../utils/suggest';

/** The arguments of a helper, without the options Handlebars gives last. */
export function argumentsOf(args: readonly unknown[]): unknown[] {
	return args.slice(0, -1);
}

/** The options Handlebars gives a helper, its last argument. */
export function optionsOf(args: readonly unknown[]): HelperOptions {
	return args.at(-1) as HelperOptions;
}

/** Throws unless there are `count` arguments, or `min` to `max`. */
export function expectCount(
	args: readonly unknown[],
	min: number,
	max = min,
): void {
	if (args.length >= min && args.length <= max) {
		return;
	}
	throw new TypeError(
		`Expected ${describeCount(min, max)}, but got ${args.length}`,
	);
}

/** `no arguments`, `exactly 2 arguments`, `1 or 2 arguments`, ... */
function describeCount(min: number, max: number): string {
	if (max === 0) {
		return 'no arguments';
	}
	if (min === max) {
		return `exactly ${plural(min)}`;
	}
	if (max === Number.POSITIVE_INFINITY) {
		return `at least ${plural(min)}`;
	}
	return max === min + 1
		? `${min} or ${plural(max)}`
		: `${min} to ${plural(max)}`;
}

function plural(count: number): string {
	return `${count} argument${count === 1 ? '' : 's'}`;
}

/** Throws unless argument `index` (0-based) is a string. */
export function expectString(args: readonly unknown[], index: number): string {
	const value = args[index];
	if (typeof value !== 'string') {
		throw invalidArgument(index, 'a string', value);
	}
	return value;
}

/** Throws unless argument `index` (0-based) is a finite number. */
export function expectNumber(args: readonly unknown[], index: number): number {
	const value = args[index];
	if (typeof value !== 'number' || !Number.isFinite(value)) {
		throw invalidArgument(index, 'a number', value);
	}
	return value;
}

/** Throws unless argument `index` (0-based) is an integer. */
export function expectInteger(args: readonly unknown[], index: number): number {
	const value = args[index];
	if (!Number.isInteger(value)) {
		throw invalidArgument(index, 'an integer', value);
	}
	return value as number;
}

/** Throws unless argument `index` (0-based) is an array or a string. */
export function expectList(
	args: readonly unknown[],
	index: number,
): unknown[] | string {
	const value = args[index];
	if (!Array.isArray(value) && typeof value !== 'string') {
		throw invalidArgument(index, 'an array or a string', value);
	}
	return value;
}

/** Throws unless argument `index` (0-based) is an array. */
export function expectArray(
	args: readonly unknown[],
	index: number,
): unknown[] {
	const value = args[index];
	if (!Array.isArray(value)) {
		throw invalidArgument(index, 'an array', value);
	}
	return value;
}

/** Throws unless argument `index` (0-based) is an object, an array is not. */
export function expectObject(
	args: readonly unknown[],
	index: number,
): Record<string, unknown> {
	const value = args[index];
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		throw invalidArgument(index, 'an object', value);
	}
	return value as Record<string, unknown>;
}

/** `2025-03-01`, or a date and a time with `Z` or an offset: `2025-03-01T10:00:00+05:30`. */
const ISO_DATE =
	/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(?:Z|([+-])(\d{2}):(\d{2})))?$/;

/**
 * Throws unless argument `index` (0-based) is a valid `Date`, an ISO 8601
 * string or a timestamp in milliseconds. A day without a time is midnight UTC,
 * and a time needs `Z` or an offset, so a date is the same on every machine.
 */
export function expectDate(args: readonly unknown[], index: number): Date {
	const value = args[index];
	if (value instanceof Date) {
		if (Number.isNaN(value.getTime())) {
			throw invalidArgument(index, 'a valid date', value);
		}
		return value;
	}
	if (typeof value === 'number') {
		const date = new Date(Number.isInteger(value) ? value : Number.NaN);
		if (Number.isNaN(date.getTime())) {
			throw invalidArgument(index, 'a timestamp in milliseconds', value);
		}
		return date;
	}
	if (typeof value === 'string') {
		const date = parseIsoDate(value);
		if (!date) {
			throw invalidArgument(
				index,
				'an ISO 8601 date, such as 2025-03-01 or 2025-03-01T10:00:00Z',
				value,
			);
		}
		return date;
	}
	throw invalidArgument(
		index,
		'a date, an ISO 8601 string or a timestamp',
		value,
	);
}

/** @returns The date, or `undefined` when the text is not one or is not a real day and time. */
function parseIsoDate(text: string): Date | undefined {
	const match = ISO_DATE.exec(text);
	if (!match) {
		return undefined;
	}
	const [, year, month, day, hour = '0', minute = '0', second = '0'] = match;
	const [
		,
		,
		,
		,
		,
		,
		,
		fraction = '0',
		sign,
		offsetHours = '0',
		offsetMinutes = '0',
	] = match;
	if (
		Number(hour) > 23 ||
		Number(minute) > 59 ||
		Number(second) > 59 ||
		Number(offsetHours) > 23 ||
		Number(offsetMinutes) > 59
	) {
		return undefined;
	}
	const date = new Date(0);
	// `setUTCFullYear`, unlike `Date.UTC`, keeps the years 0 to 99 as they are
	date.setUTCFullYear(Number(year), Number(month) - 1, Number(day));
	date.setUTCHours(
		Number(hour),
		Number(minute),
		Number(second),
		Number(fraction.padEnd(3, '0')),
	);
	// a day past the end of its month moves into the next one
	if (
		date.getUTCFullYear() !== Number(year) ||
		date.getUTCMonth() !== Number(month) - 1 ||
		date.getUTCDate() !== Number(day)
	) {
		return undefined;
	}
	const offset =
		(sign === '-' ? -1 : 1) *
		(Number(offsetHours) * 60 + Number(offsetMinutes));
	return new Date(date.getTime() - offset * 60_000);
}

/** `Expected argument 2 to be a string, got: 5` */
export function invalidArgument(
	index: number,
	expected: string,
	value: unknown,
): TypeError {
	return new TypeError(
		`Expected argument ${index + 1} to be ${expected}, got: ${describeValue(value)}`,
	);
}

/** Truthy as `{{#if}}` sees it: an empty array is not. */
export function isTruthy(value: unknown): boolean {
	return Boolean(value) && !(Array.isArray(value) && value.length === 0);
}
