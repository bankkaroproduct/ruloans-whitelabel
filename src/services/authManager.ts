class AuthManager {
  private token: string | null = null;
  private expiresAt: Date | null = null;
  private readonly tokenUrl: string;

  constructor() {
    this.tokenUrl = '/api/token';
  }

  private clearToken() {
    this.token = null;
    this.expiresAt = null;
  }

  async getToken(): Promise<string> {
    // Return cached token if still valid
    if (this.token && this.expiresAt && this.expiresAt > new Date()) {
      return this.token;
    }

    try {
      const response = await fetch(this.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'same-origin',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch auth token');
      }

      const data = await response.json();

      if (data.status === 'success' && data.data.jwttoken) {
        this.token = data.data.jwttoken;
        this.expiresAt = new Date(data.data.expiresAt);
        return this.token as string;
      }

      throw new Error('Invalid token response');
    } catch (error) {
      console.error('Auth error:', error instanceof Error ? error.message : 'unknown');
      throw error;
    }
  }

  async makeAuthenticatedRequest(url: string, options: RequestInit = {}): Promise<Response> {
    const send = async () => fetch(url, {
      ...options,
      credentials: 'same-origin',
      headers: {
        ...options.headers,
        'partner-token': await this.getToken(),
        'Content-Type': 'application/json'
      }
    });

    const response = await send();
    // The proxy returns 401 when the session cookie has expired or is missing
    // (e.g. a tab left open across a deploy). Fetch a fresh token once and retry.
    if (response.status === 401) {
      this.clearToken();
      return send();
    }
    return response;
  }
}

export const authManager = new AuthManager();
