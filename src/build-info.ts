import { execSync } from 'node:child_process';

export const REPO_URL = 'https://github.com/kashsuks/blog';

// Evaluated once per build.
export const BUILD_TIME = new Date().toISOString();

function getCommit(): string | undefined {
	try {
		return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
			.toString()
			.trim() || undefined;
	} catch {
		return undefined; // not built from a git checkout
	}
}

export const BUILD_COMMIT = getCommit();
