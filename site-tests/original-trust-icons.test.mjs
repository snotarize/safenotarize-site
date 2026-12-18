import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const exact = {
 'security-checked.png':'4535bc9de083e67412b368fdd8f25e6b4b28348168cbf42f3a45b5669c101864',
 'certificate.png':'7bc3ff61b6006e14262070095f31246f372ea47d911190ca573cf409c8aa28fa',
 'encrypted.png':'a381d3d31392cacf5ff4c3daa34d1d7594c6f4f746a1845d64f24f4437ff1765',
 'verified.png':'06e1a4c0e9caadd235b889e222f4d8c71873cb29c780c48535432a0494a4f426',
 'verified-white.png':'b52669c41bcfcfe93332adfa59acc74917cd919a6084e2fd9a86678dfe41ca00'
};
test('original trust artwork is byte-identical to the files used by the previous site',()=>{
 for (const [name,sha] of Object.entries(exact)) assert.equal(createHash('sha256').update(readFileSync(new URL('../assets/original-trust/'+name,import.meta.url))).digest('hex'),sha);
});
