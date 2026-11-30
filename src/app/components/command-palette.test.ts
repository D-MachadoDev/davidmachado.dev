import { describe, expect, it } from "vitest";
import { filterCommands, type CommandItem } from "./CommandPalette";

const noop = () => {};

const sample: CommandItem[] = [
	{
		id: "demo-zentric",
		group: "demos",
		label: "Zentric — Live demo",
		hint: "zentric.me/buyer",
		keywords: "zentric .net react marketplace",
		run: noop,
	},
	{
		id: "demo-faroo",
		group: "demos",
		label: "Faroo — Live demo",
		hint: "faroo.tech",
		keywords: "faroo rental postgresql hangfire",
		run: noop,
	},
	{
		id: "action-email",
		group: "actions",
		label: "copy email",
		hint: "davidmachado.dev07@gmail.com",
		keywords: "contact mail",
		run: noop,
	},
];

describe("filterCommands", () => {
	it("returns all items when query is empty", () => {
		expect(filterCommands(sample, "   ")).toHaveLength(3);
	});

	it("matches by label, hint, or keywords case-insensitively", () => {
		expect(filterCommands(sample, "buyer").map((item) => item.id)).toEqual([
			"demo-zentric",
		]);
		expect(filterCommands(sample, "HANGFIRE").map((item) => item.id)).toEqual([
			"demo-faroo",
		]);
		expect(filterCommands(sample, "gmail").map((item) => item.id)).toEqual([
			"action-email",
		]);
	});
});
