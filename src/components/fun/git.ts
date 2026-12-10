// Build-time git reads for the "proof" bits. Every call fails soft: no git, no line.
import { execFileSync } from 'node:child_process';

const git = (...args: string[]) => {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
};

export type BuildCommit = ReturnType<typeof buildCommit>;
export const buildCommit = () => {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA || git('rev-parse', 'HEAD');
  return sha
    ? { sha, short: sha.slice(0, 7), builtAt: new Date().toISOString() }
    : null;
};
