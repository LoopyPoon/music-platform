export const oauthConfig = {
  // Auth Server
  authServerUrl: import.meta.env.VITE_AUTH_URL || 'http://localhost:8081',
  
  // OAuth endpoints
  authorizationEndpoint: '/oauth2/authorize',
  tokenEndpoint: '/oauth2/token',
  userinfoEndpoint: '/userinfo',
  logoutEndpoint: '/connect/logout', // Обновлено!
  
  // Client
  clientId: 'pm-spa',
  redirectUri: import.meta.env.VITE_REDIRECT_URI || 'http://localhost:5173/callback',
  postLogoutRedirectUri: import.meta.env.VITE_POST_LOGOUT_URI || 'http://localhost:5173/',
  
  // Scopes - только те что поддерживает сервер
  scopes: ['openid'],
  
  // Full URLs
  get authorizationUrl() {
    return `${this.authServerUrl}${this.authorizationEndpoint}`;
  },
  get tokenUrl() {
    return `${this.authServerUrl}${this.tokenEndpoint}`;
  },
  get userinfoUrl() {
    return `${this.authServerUrl}${this.userinfoEndpoint}`;
  },
  get logoutUrl() {
    return `${this.authServerUrl}${this.logoutEndpoint}`;
  },
};
