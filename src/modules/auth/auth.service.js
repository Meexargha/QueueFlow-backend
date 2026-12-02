export class AuthService {
  async login(credentials) {
    // Implement login logic
    return { token: "sample-token", user: credentials };
  }

  async register(userData) {
    // Implement registration logic
    return { success: true, user: userData };
  }
}

export default new AuthService();
