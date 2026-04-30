import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { ChangedFile, FileStatus } from '../types.js';

function getFiles(cmd: string): string[] {
  try {
    const output = execSync(cmd, { encoding: 'utf-8' });
    return output.split('\n').filter(Boolean);
  } catch {
    return [];
  }
}

function getStatusMap(): Map<string, FileStatus> {
  const map = new Map<string, FileStatus>();

  getFiles('git diff --name-only').forEach(f => map.set(f, 'modified'));
  getFiles('git diff --cached --name-only').forEach(f => map.set(f, 'staged'));
  getFiles('git ls-files --others --exclude-standard').forEach(f => map.set(f, 'untracked'));

  return map;
}

export function getLastChangedFiles(root: string): ChangedFile[] {
  const map = getStatusMap();

  const files: ChangedFile[] = [];

  for (const [file, status] of map.entries()) {
    try {
      const fullPath = path.join(root, file);
      const stat = fs.statSync(fullPath);
      files.push({
        path: file,
        status,
        mtime: stat.mtimeMs
      });
    } catch { }
  }

  return files
    .sort((a, b) => b.mtime - a.mtime)
    .slice(0, 3);
}
