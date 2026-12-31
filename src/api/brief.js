const services = new Set(['Strategy', 'Branding', 'UX/UI', 'Technology', 'Packaging', 'Content & Motion', 'Environment Design', 'Murals', 'Help me figure it out']);

module.exports = async function brief(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return res.status(415).end();

  const data = req.body || {};
  const validText = (value, max) => typeof value === 'string' && value.length <= max;
  if (!validText(data.name, 120) || !data.name.trim() || /[\r\n]/.test(data.name)
      || !validText(data.company, 180) || !validText(data.message, 5000) || !data.message.trim()
      || !validText(data.email, 254) || !/^[^\s@<> ,;]+@[^\s@<> ,;]+\.[^\s@<> ,;]+$/.test(data.email)
      || !Array.isArray(data.services) || data.services.length > services.size
      || !data.services.every(value => services.has(value))
      || typeof data.requestId !== 'string'
      || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(data.requestId)) return res.status(400).end();

  const { RESEND_API_KEY, BRIEF_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !BRIEF_FROM_EMAIL) return res.status(503).end();
  try {
    const delivery = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': 'brief/' + data.requestId },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        from: BRIEF_FROM_EMAIL, to: ['hello@howaboutthat.in'], reply_to: data.email,
        subject: 'Project enquiry from ' + data.name,
        text: ['Name: ' + data.name, 'Email: ' + data.email, 'Company: ' + (data.company || '—'),
          'Services: ' + (data.services.join(', ') || 'Not sure yet'), '', 'Enquiry:', data.message].join('\n')
      })
    });
    if (delivery.ok && (await delivery.json()).id) return res.status(200).json({sent: true});
  } catch {
    // A retry with the same submission ID can safely recover a lost response.
  }
  return res.status(502).end();
};
