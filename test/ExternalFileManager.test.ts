/* Copyright (C) 2019-2025
 * Julian Valentin, Daniel Spitzer, LTeX+ Development Community
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import * as Assert from "node:assert";

import ExternalFileManager from "../src/ExternalFileManager";

// biome-ignore lint/suspicious/noTemplateCurlyInString: the variable as users write it in a setting
const WORKSPACE_FOLDER: string = "${workspaceFolder}";

describe("Test ExternalFileManager", () => {
	it("Test removeWorkspaceFolderVariable()", () => {
		// "${workspaceFolder}" followed by "/" or "\" or nothing stands for the
		// workspace folder; the rest is the path inside it.
		Assert.strictEqual(
			ExternalFileManager.removeWorkspaceFolderVariable(
				`${WORKSPACE_FOLDER}/.ltex/dict.txt`,
			),
			".ltex/dict.txt",
		);
		Assert.strictEqual(
			ExternalFileManager.removeWorkspaceFolderVariable(
				`${WORKSPACE_FOLDER}\\.ltex\\dict.txt`,
			),
			".ltex\\dict.txt",
		);
		Assert.strictEqual(
			ExternalFileManager.removeWorkspaceFolderVariable(WORKSPACE_FOLDER),
			"",
		);

		// The variable counts only as a whole path component, and only at the
		// start of the path.
		Assert.strictEqual(
			ExternalFileManager.removeWorkspaceFolderVariable(
				`${WORKSPACE_FOLDER}x/dict.txt`,
			),
			null,
		);
		Assert.strictEqual(
			ExternalFileManager.removeWorkspaceFolderVariable(
				`dir/${WORKSPACE_FOLDER}/dict.txt`,
			),
			null,
		);
		Assert.strictEqual(
			ExternalFileManager.removeWorkspaceFolderVariable(".ltex/dict.txt"),
			null,
		);
	});
});
