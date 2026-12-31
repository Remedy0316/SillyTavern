import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { sync as writeFileAtomicSync } from 'write-file-atomic';
import { generatePasswordHash, verifyPasswordHash } from '../src/basic-auth-password.js';

assert.equal(process.versions.node, process.env.NODE_VERSION);
const password = randomUUID();
const hash = await generatePasswordHash(password);
assert.ok(await verifyPasswordHash(hash, password));

// Chat and settings saves both use positioned writes through write-file-atomic.
const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'st-docker-'));
try {
    const file = path.join(directory, 'chat.jsonl');
    for (const text of ['Hello', 'Saved again 🌸']) {
        const message = JSON.stringify({ mes: text });
        writeFileAtomicSync(file, message, 'utf8');
        assert.equal(fs.readFileSync(file, 'utf8'), message);
    }
} finally {
    fs.rmSync(directory, { recursive: true, force: true });
}

console.log(`Node.js ${process.version} passed Argon2id and atomic write checks.`);
