(async () => {
  try {
    const u = 'testuser_' + Math.floor(Math.random() * 1000000);
    const pw = 'TestPass123!';
    const base = 'http://localhost:4000';

    const regResp = await fetch(base + '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: u, password: pw })
    });
    const regJson = await regResp.json().catch(() => ({}));
    console.log('REGISTER', regResp.status, JSON.stringify(regJson));

    const loginResp = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: u, password: pw })
    });
    const loginJson = await loginResp.json().catch(() => ({}));
    console.log('LOGIN', loginResp.status, JSON.stringify(loginJson));

    const token = loginJson.token;
    const meResp = await fetch(base + '/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const meJson = await meResp.json().catch(() => ({}));
    console.log('ME-AUTH', meResp.status, JSON.stringify(meJson));

    const meNoAuthResp = await fetch(base + '/api/auth/me');
    const meNoAuthText = await meNoAuthResp.text();
    console.log('ME-NOAUTH', meNoAuthResp.status, meNoAuthText);
  } catch (err) {
    console.error('ERROR', err);
    process.exit(1);
  }
})();
