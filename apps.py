#!/usr/bin/env python3
"""Lists every app in your GitHub repositories that uses home-ui: the version it names and where, and any copy of
the files still kept in a repo. It reads through `gh` with your own sign-in, and changes nothing.
Run it in this folder, with the tags fetched."""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

FILES = ("home-ui.css", "home-ui-icons.css", "home-ui-theme.js", "home-ui-sort.js")
VERSION = r"v?(\d+\.\d+\.\d+)"


def run(*cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


tags = sorted(run("git", "tag", "-l", "v*").stdout.split(), key=lambda t: [int(n) for n in re.findall(r"\d+", t)])
if not tags:
    sys.exit("no tags here: git fetch --tags")
newest = tags[-1].lstrip("v")

me = json.loads(run("gh", "repo", "view", "--json", "name,owner").stdout)
owner = me["owner"]["login"]
repos = json.loads(run("gh", "repo", "list", owner, "--limit", "1000", "--no-archived", "--source", "--json", "name,defaultBranchRef").stdout)


def named(path, text):
    """The version a file asks for, if it asks for one."""
    if path.endswith("package.json"):
        try:
            pack = json.loads(text)
        except ValueError:
            return None
        asks = {**pack.get("devDependencies", {}), **pack.get("dependencies", {})}.get("home-ui")
        found = asks and re.search(VERSION, asks)
        return found[1] if found else asks
    found = re.search(r"\bHOME_UI=[\"']?" + VERSION, text)  # a Dockerfile's ARG, or a script
    return found and found[1]


def look(repo):
    name, branch = repo["name"], (repo["defaultBranchRef"] or {}).get("name")
    if not branch or name == me["name"]:
        return []
    got = run("gh", "api", f"repos/{owner}/{name}/git/trees/{branch}?recursive=1")
    if got.returncode:
        return []
    rows = []
    for item in json.loads(got.stdout).get("tree", []):
        path = item["path"]
        base = path.rpartition("/")[2]
        if item["type"] != "blob" or "node_modules/" in path:
            continue
        if base in FILES:
            rows.append((name, "a copy", path))
        elif base == "package.json" or base.startswith("Dockerfile") or ("/" not in path and base.endswith(".sh")):
            text = run("gh", "api", "-H", "Accept: application/vnd.github.raw", f"repos/{owner}/{name}/contents/{path}?ref={branch}").stdout
            says = named(path, text)
            if says:
                rows.append((name, says, path))
    return rows


with ThreadPoolExecutor(8) as pool:
    rows = sorted(row for found in pool.map(look, repos) for row in found)

apps = {}
for name, says, path in rows:
    apps.setdefault(name, {}).setdefault(says, []).append(path)
behind = False
for name, by in apps.items():
    for says, paths in by.items():
        note = "" if says in (newest, "a copy") else "  behind"
        behind = behind or says != newest
        print(f"{name:16} {says}{note:8}  {'  '.join(paths)}")
print(f"\n{len(apps)} apps. The newest is {newest}.")
sys.exit(behind)
