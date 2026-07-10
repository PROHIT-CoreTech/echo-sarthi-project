/**
 * EcomSaarthi API client (browser).
 * Handles the JWT, redirects to login on 401, and exposes one method per module.
 */
(function () {
  const BASE = window.ES_API_BASE || `${location.origin}/api`;

  function token() {
    return localStorage.getItem('es_token');
  }

  function logout() {
    localStorage.removeItem('es_token');
    localStorage.removeItem('es_user');
    location.href = 'login.html';
  }

  const cache = {};

  function clearCache() {
    for (const key in cache) {
      delete cache[key];
    }
  }

  async function request(path, options = {}) {
    const res = await fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token()}`,
        ...(options.headers || {}),
      },
    });
    if (res.status === 401) {
      logout();
      throw new Error('Session expired');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  async function requestWithCache(path, options = {}, ttl = 30000) {
    const isGet = !options.method || options.method === 'GET';
    if (isGet) {
      const cached = cache[path];
      if (cached && (Date.now() - cached.timestamp < ttl)) {
        return cached.data;
      }
    }
    const data = await request(path, options);
    if (isGet) {
      cache[path] = { data, timestamp: Date.now() };
    }
    return data;
  }

  window.ESApi = {
    token,
    logout,
    user: () => JSON.parse(localStorage.getItem('es_user') || 'null'),
    requireAuth() {
      if (!token()) {
        location.href = 'login.html';
        return false;
      }
      return true;
    },
    clearCache,
    me: () => requestWithCache('/auth/me'),
    overview: () => requestWithCache('/overview'),
    profit: () => requestWithCache('/profit'),
    inventory: () => requestWithCache('/inventory'),
    returns: () => requestWithCache('/returns'),
    pricing: () => requestWithCache('/pricing'),
    festival: () => requestWithCache('/festival'),
    delivery: () => requestWithCache('/delivery'),
    omniview: () => requestWithCache('/omniview'),
    notifications: () => requestWithCache('/notifications'),
    integrations: () => requestWithCache('/integrations'),
    connect: (platform) => {
      clearCache();
      return request(`/integrations/${platform}/connect`, { method: 'POST' });
    },
    disconnect: (platform) => {
      clearCache();
      return request(`/integrations/${platform}/disconnect`, { method: 'POST' });
    },
    sync: (platform) => {
      clearCache();
      return request(`/integrations/${platform}/sync`);
    },
  };
})();
