(async () => {
  try {
    const signupRes = await fetch('http://localhost:3001/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: `smoke_node_${Date.now()}@example.com`, password: 'pw123456', confirmPassword: 'pw123456', firstName: 'Smoke', lastName: 'Node' })
    });
    const signupJson = await signupRes.json().catch(() => ({}));
    console.log('POST /api/signup ->', signupRes.status, signupJson);

    const usersRes = await fetch('http://localhost:3001/api/users');
    const usersJson = await usersRes.json().catch(() => []);
    console.log('GET /api/users ->', usersRes.status, usersJson);
  } catch (err) {
    console.error('Smoke test error:', err.message);
    process.exit(2);
  }
})();
