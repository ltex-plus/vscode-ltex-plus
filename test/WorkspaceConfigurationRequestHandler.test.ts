/* Copyright (C) 2019-2025
 * Julian Valentin, Daniel Spitzer, LTeX+ Development Community
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import * as Assert from "node:assert";

import WorkspaceConfigurationRequestHandler from "../src/WorkspaceConfigurationRequestHandler";

describe("Test WorkspaceConfigurationRequestHandler", () => {
	const cleanUp: (array: string[]) => string[] =
		WorkspaceConfigurationRequestHandler.cleanUpWorkspaceSpecificStringArray;

	it("Test order of entries", () => {
		// Case and accents are ignored: entries that differ only in them keep the
		// order in which they were given.
		Assert.deepStrictEqual(
			cleanUp(["zebra", "Éclair", "apple", "eclair", "Banana", "Apple"]),
			["apple", "Apple", "Banana", "Éclair", "eclair", "zebra"],
		);
	});

	it("Test duplicate and negative entries", () => {
		Assert.deepStrictEqual(cleanUp(["b", "a", "b"]), ["a", "b"]);
		Assert.deepStrictEqual(cleanUp(["b", "a", "-b"]), ["a"]);
	});
});
