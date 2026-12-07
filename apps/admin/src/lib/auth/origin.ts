/** Resolve the admin origin using server configuration only. */
export function getAdminAuthOrigin(env: NodeJS.ProcessEnv = process.env) {
  const onRender = env.RENDER === 'true' || Boolean(env.RENDER_EXTERNAL_URL);
  for (const candidate of [env.AUTH_URL, env.RENDER_EXTERNAL_URL, env.NEXTAUTH_URL]) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      const internal = url.hostname === '0.0.0.0' || url.hostname === '[::]';
      const validProtocol = url.protocol === 'https:' || (!onRender && url.protocol === 'http:');
      if (internal || !validProtocol || url.username || url.password) continue;
      return url.origin;
    } catch {
      // An invalid explicit URL must not prevent the Render fallback.
    }
  }
}

/** Pin Auth.js to the configured origin before it builds sign-in URLs. */
export function configureAdminAuthOrigin(env: NodeJS.ProcessEnv = process.env) {
  const origin = getAdminAuthOrigin(env);
  if (origin) env.AUTH_URL = origin;
}
