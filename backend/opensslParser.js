// backend/opensslParser.js

// In the future you can replace this with real OpenSSL parsing logic.
// For now we return a fixed 3-cert chain so the front end is easy to test.

export function getMockChainForHost(host) {
  const now = new Date();
  const oneDayMs = 24 * 60 * 60 * 1000;

  function fmt(d) {
    return d.toUTCString();
  }

  // Simple example: Root -> Intermediate -> Leaf
  const rootNotAfter = new Date(now.getTime() + 365 * oneDayMs);
  const interNotAfter = new Date(now.getTime() + 90 * oneDayMs);
  const leafNotAfter = new Date(now.getTime() + 20 * oneDayMs);

  const chain = [
    {
      id: "root",
      label: "CN=Example Root CA",
      subject: "CN=Example Root CA, O=Example, C=US",
      issuer: "CN=Example Root CA, O=Example, C=US",
      notBefore: fmt(new Date(now.getTime() - 365 * oneDayMs)),
      notAfter: fmt(rootNotAfter),
      daysRemaining: Math.round((rootNotAfter - now) / oneDayMs),
      type: "root",
      valid: true,
      expiringSoon: false,
      expired: false,
      parentId: null
    },
    {
      id: "intermediate",
      label: "CN=Example Intermediate CA",
      subject: "CN=Example Intermediate CA, O=Example, C=US",
      issuer: "CN=Example Root CA, O=Example, C=US",
      notBefore: fmt(new Date(now.getTime() - 180 * oneDayMs)),
      notAfter: fmt(interNotAfter),
      daysRemaining: Math.round((interNotAfter - now) / oneDayMs),
      type: "intermediate",
      valid: true,
      expiringSoon: false,
      expired: false,
      parentId: "root"
    },
    {
      id: "leaf",
      label: `CN=${host}`,
      subject: `CN=${host}, O=Example Site, C=US`,
      issuer: "CN=Example Intermediate CA, O=Example, C=US",
      notBefore: fmt(new Date(now.getTime() - 30 * oneDayMs)),
      notAfter: fmt(leafNotAfter),
      daysRemaining: Math.round((leafNotAfter - now) / oneDayMs),
      type: "leaf",
      valid: true,
      expiringSoon: true, // under 30 days
      expired: false,
      parentId: "intermediate"
    }
  ];

  return chain;
}
