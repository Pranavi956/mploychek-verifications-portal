const { spawn } = require('child_process');
const http = require('http');

function req(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const data = body ? JSON.stringify(body) : null;
    if (data) headers['Content-Length'] = Buffer.byteLength(data);
    const r = http.request(
      { hostname: '127.0.0.1', port: 3000, path, method, headers },
      (res) => {
        let buf = '';
        res.on('data', (c) => (buf += c));
        res.on('end', () => {
          let json;
          try { json = JSON.parse(buf); } catch (e) { json = buf; }
          resolve({ status: res.statusCode, body: json });
        });
      },
    );
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

async function main() {
  const server = spawn('node', ['dist/server.js'], { stdio: ['ignore', 'pipe', 'pipe'] });
  server.stdout.on('data', (d) => process.stdout.write('[srv] ' + d));
  server.stderr.on('data', (d) => process.stderr.write('[srv-err] ' + d));
  server.on('exit', (code) => console.log('[srv] exit code', code));
  process.on('exit', () => server.kill());
  await new Promise((r) => setTimeout(r, 2500));

  try {
    console.log('\n--- /api/health ---');
    console.log(await req('GET', '/api/health'));

    console.log('\n--- Login admin ---');
    const adminLogin = await req('POST', '/api/auth/login', { userId: 'admin', password: 'admin123', role: 'Admin' });
    console.log('status:', adminLogin.status, 'role:', adminLogin.body && adminLogin.body.user && adminLogin.body.user.role);
    const adminToken = adminLogin.body.token;

    console.log('\n--- Login wrong role (should 403) ---');
    console.log(await req('POST', '/api/auth/login', { userId: 'admin', password: 'admin123', role: 'General User' }));

    console.log('\n--- Login pranavi ---');
    const userLogin = await req('POST', '/api/auth/login', { userId: 'pranavi', password: 'pass123', role: 'General User' });
    console.log('status:', userLogin.status, 'role:', userLogin.body && userLogin.body.user && userLogin.body.user.role);
    const userToken = userLogin.body.token;

    console.log('\n--- GET /api/users (admin) ---');
    const usersResp = await req('GET', '/api/users', null, adminToken);
    console.log('status:', usersResp.status, 'count:', usersResp.body.length);
    console.log(usersResp.body.map((u) => u.userId + ' / ' + u.role).join(', '));

    console.log('\n--- GET /api/users no token (should 401) ---');
    console.log(await req('GET', '/api/users'));

    console.log('\n--- GET /api/records as pranavi (delay=1200) ---');
    const t0 = Date.now();
    const recs = await req('GET', '/api/records?delay=1200', null, userToken);
    const elapsed = Date.now() - t0;
    console.log('status:', recs.status, 'count:', recs.body.length, 'elapsed:', elapsed, 'ms');
    recs.body.forEach((r) => console.log(' -', r.candidateName, '|', r.checkType, '|', r.status, '| assigned:', r.assignedTo));

    console.log('\n--- GET /api/records as admin ---');
    const adminRecs = await req('GET', '/api/records', null, adminToken);
    console.log('status:', adminRecs.status, 'count:', adminRecs.body.length);

    console.log('\n--- Create user (admin) ---');
    const created = await req('POST', '/api/users', {
      userId: 'testuser', password: 'test1234', fullName: 'Test User',
      email: 'test@mploychek.local', role: 'General User', department: 'QA',
    }, adminToken);
    console.log('status:', created.status, 'userId:', created.body.userId);

    console.log('\n--- Delete user ---');
    const del = await req('DELETE', '/api/users/' + created.body.id, null, adminToken);
    console.log('status:', del.status);
  } catch (e) {
    console.error('FAIL:', e);
    process.exitCode = 1;
  } finally {
    server.kill();
  }
}

main();
