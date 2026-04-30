#!/usr/bin/env node
import chalk from 'chalk';
import { getLastChangedFiles } from './git/files.js';
import { getLastChanges } from './git/diff.js';
import { getLastGitCommands } from './git/reflog.js';
import fs from 'fs';
import path from 'path';
function formatRelativeTime(date) {
    const diff = Date.now() - date;
    const sec = Math.floor(diff / 1000);
    if (sec < 60)
        return `just now`;
    const min = Math.floor(sec / 60);
    if (min < 60)
        return `${min} min ago`;
    const h = Math.floor(min / 60);
    if (h < 24)
        return `${h} h ago`;
    const d = Math.floor(h / 24);
    return `${d} d ago`;
}
function ensureGitRepo(root) {
    return fs.existsSync(path.join(root, '.git'));
}
function statusColor(status) {
    if (status === 'modified')
        return chalk.yellow(status);
    if (status === 'staged')
        return chalk.blue(status);
    return chalk.magenta(status);
}
async function main() {
    const root = process.cwd();
    if (!ensureGitRepo(root)) {
        console.log(chalk.red('Not a git repository'));
        return;
    }
    const files = getLastChangedFiles(root);
    const changes = getLastChanges(files.map(f => f.path));
    const commands = getLastGitCommands(root);
    console.log(chalk.bold('\n─── FILES ───────────────────────────\n'));
    if (!files.length) {
        console.log(chalk.gray('  No recent files\n'));
    }
    else {
        files.forEach((f, i) => {
            console.log(`  ${chalk.gray('│')} ${chalk.cyan('●')} ${chalk.cyan(f.path)}`);
            console.log(`  ${chalk.gray('│')}   ${statusColor(f.status)}  ${chalk.gray(formatRelativeTime(f.mtime))}`);
            if (i !== files.length - 1) {
                console.log(`  ${chalk.gray('│')}`);
            }
        });
        console.log();
    }
    console.log(chalk.bold('─── CHANGES ─────────────────────────\n'));
    if (!changes.length) {
        console.log(chalk.gray('  No changes\n'));
    }
    else {
        let count = 0;
        const grouped = new Map();
        for (const c of changes) {
            if (!grouped.has(c.file))
                grouped.set(c.file, []);
            grouped.get(c.file).push(c);
        }
        for (const [file, lines] of grouped.entries()) {
            console.log(`  ${chalk.gray('│')} ${chalk.cyan('●')} ${chalk.cyan(file)}`);
            for (const l of lines) {
                if (count >= 5)
                    break;
                const colored = l.type === 'add' ? chalk.green(l.line) : chalk.red(l.line);
                console.log(`  ${chalk.gray('│')}   ${colored}`);
                count++;
            }
            console.log(`  ${chalk.gray('│')}`);
            if (count >= 5)
                break;
        }
        if (count >= 5) {
            console.log(`  ${chalk.gray('└─')} ${chalk.gray('...')}\n`);
        }
    }
    console.log(chalk.bold('─── GIT ─────────────────────────────\n'));
    if (!commands.length) {
        console.log(chalk.gray('  No commands\n'));
    }
    else {
        commands.forEach((c, i) => {
            console.log(`  ${chalk.gray('│')} ${chalk.cyan('●')} ${chalk.white(c.command)}`);
            console.log(`  ${chalk.gray('│')}   ${chalk.gray(formatRelativeTime(c.timestamp))}`);
            if (i !== commands.length - 1) {
                console.log(`  ${chalk.gray('│')}`);
            }
        });
        console.log();
    }
}
main();
