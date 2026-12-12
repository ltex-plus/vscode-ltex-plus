#!/usr/bin/python3

# Copyright (C) 2019-2025
# Julian Valentin, Daniel Spitzer, LTeX+ Development Community
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.

import json
import os
import pathlib
import re
import subprocess
import sys
import time
import traceback
from typing import Any, Optional, Tuple
import urllib.parse
import urllib.request



repoDirPath = pathlib.Path(__file__).parent.parent



def getToBeDownloadedVersions() -> Tuple[str, str]:
  with open(repoDirPath.joinpath("src", "DependencyManager.ts"), "r") as f:
    dependencyManagerTypescript = f.read()

  matches = re.findall(r"_toBeDownloadedLtexLsTag: string = *\"(.*?)\";",
      dependencyManagerTypescript)
  assert len(matches) == 1
  toBeDownloadedLtexLsTag = matches[0]

  matches = re.findall(r"_toBeDownloadedLtexLsVersion: string = *\"(.*?)\";",
      dependencyManagerTypescript)
  assert len(matches) == 1
  toBeDownloadedLtexLsVersion = matches[0]

  return toBeDownloadedLtexLsTag, toBeDownloadedLtexLsVersion

toBeDownloadedLtexLsTag, toBeDownloadedLtexLsVersion = getToBeDownloadedVersions()



organization, repository = "ltex-plus", "vscode-ltex-plus"



RETRY_WAIT_SECONDS = [5, 15, 30]

def requestFromGitHub(url: str, decodeAsJson: bool = True,
      method: Optional[str] = None, data: Optional[str] = None) -> Any:
  headers = {}

  if "LTEX_GITHUB_OAUTH_TOKEN" in os.environ:
    headers["Authorization"] = "token {}".format(os.environ["LTEX_GITHUB_OAUTH_TOKEN"])

  apiRequest = urllib.request.Request(url, headers=headers,
      data=(None if data is None else data.encode()), method=method)

  # GitHub sometimes refuses requests when its servers are overloaded, with HTTP 429 and a
  # message such as "haproxy queue timeout", or with a 5xx status. Such a refusal passes, so a
  # request that only reads is repeated after waiting, longer each time. A request that changes
  # something, such as creating a release, is not repeated, in case GitHub carried it out.
  isRead: bool = (method is None) or (method == "GET")
  retryWaitSeconds: list = (RETRY_WAIT_SECONDS if isRead else [])

  for waitSeconds in retryWaitSeconds + [None]:
    try:
      with urllib.request.urlopen(apiRequest) as f: response = f.read()
      break
    except urllib.error.HTTPError as e:
      if (waitSeconds is not None) and ((e.code == 429) or (e.code >= 500)):
        print(f"GitHub answered {url} with HTTP {e.code}, retrying in {waitSeconds} s")
        time.sleep(waitSeconds)
        continue

      traceback.print_exc()
      print("Response body: \"{!r}\"".format(e.read()))
      sys.exit(1)

  if decodeAsJson: response = json.loads(response)
  return response
