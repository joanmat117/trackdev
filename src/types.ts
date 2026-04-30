export type FileStatus = 'modified' | 'staged' | 'untracked';

export interface ChangedFile {
  path: string;
  status: FileStatus;
  mtime: number;
}

export interface DiffLine {
  file: string;
  line: string;
  type: 'add' | 'remove';
}

export interface GitCommand {
  command: string;
  timestamp: number;
}
