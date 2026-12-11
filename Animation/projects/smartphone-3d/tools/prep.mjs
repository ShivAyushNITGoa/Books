import {spawnSync} from 'node:child_process';
const py = process.env.PYTHON || 'python3';
const r = spawnSync(py, ['tools/prep.py'], {stdio: 'inherit', env: process.env});
process.exit(r.status ?? 1);
