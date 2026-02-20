const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const api = {
  async get(path) {
    const res = await fetch(`${BASE}${path}`);
    return res.json();
  },

  async post(path, body) {
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return { ok: res.ok, status: res.status, data: await res.json() };
  },

  // Registers or fetches a user by username
  async registerUser(username) {
    return this.post("/api/users/register", { username });
  },
};
