export const db = {
  sessions: new Map(),
  orders: new Map(),
  access: new Map(),
  reset() {
    this.sessions.clear();
    this.orders.clear();
    this.access.clear();
  },
  grantAccess(userId, plan) {
    this.access.set(userId, plan);
  },
  revokeAccess(userId) {
    this.access.delete(userId);
  },
  hasAccess(userId) {
    return this.access.has(userId);
  },
};
