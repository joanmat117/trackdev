import { execSync } from 'child_process';
import { DiffLine } from '../types.js';

function getDiff(cmd: string): string {
  try {
    return execSync(cmd, { encoding: 'utf-8', maxBuffer: 1024 * 1024 });
  } catch {
    return '';
  }
}

function parseDiff(diff: string): DiffLine[] {
  const lines = diff.split('\n');
  const result: DiffLine[] = [];
  let currentFile = '';

  for (const line of lines) {
    if (line.startsWith('diff --git')) {
      const match = line.match(/b\/(.+)$/);
      if (match) currentFile = match[1];
    } else if (line.startsWith('+') && !line.startsWith('+++')) {
      result.push({ file: currentFile, line, type: 'add' });
    } else if (line.startsWith('-') && !line.startsWith('---')) {
      result.push({ file: currentFile, line, type: 'remove' });
    }
  }

  return result;
}

export function getLastChanges(priorityFiles: string[]): DiffLine[] {
  const diff = getDiff('git diff') + '\n' + getDiff('git diff --cached');
  const parsed = parseDiff(diff);

  const ordered: DiffLine[] = [];

  for (const file of priorityFiles) {
    for (const line of parsed) {
      if (line.file === file) {
        ordered.push(line);
      }
    }
  }

  return ordered.slice(0, 5);
}
