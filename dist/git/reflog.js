import fs from 'fs';
import path from 'path';
const excluded = ['status', 'diff', 'log', 'show', 'reflog', 'help'];
function isValid(command) {
    return !excluded.some(e => command.includes(e));
}
export function getLastGitCommands(root) {
    try {
        const file = path.join(root, '.git', 'logs', 'HEAD');
        if (!fs.existsSync(file))
            return [];
        const lines = fs.readFileSync(file, 'utf-8').trim().split('\n').reverse();
        const results = [];
        for (const line of lines) {
            const parts = line.split('\t');
            if (parts.length < 2)
                continue;
            const meta = parts[0].split(' ');
            const timestamp = parseInt(meta[meta.length - 2]) * 1000;
            const command = parts[1].replace(/^.*?: /, '');
            if (!isValid(command))
                continue;
            results.push({ command: `git ${command}`, timestamp });
            if (results.length === 3)
                break;
        }
        return results;
    }
    catch {
        return [];
    }
}
