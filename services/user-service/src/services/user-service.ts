import { v4 as uuidv4 } from 'uuid';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

export class UserService {
  private users: Map<string, User> = new Map();

  constructor() {
    // Seed with demo users
    const demo = { id: 'usr_1', email: 'alice@example.com', name: 'Alice Johnson', role: 'admin', createdAt: new Date().toISOString() };
    this.users.set(demo.id, demo);
  }

  getAll(): User[] {
    return Array.from(this.users.values());
  }

  getById(id: string): User | undefined {
    return this.users.get(id);
  }

  create(data: { email: string; name: string; role?: string }): User {
    const user: User = {
      id: uuidv4(),
      email: data.email,
      name: data.name,
      role: data.role || 'user',
      createdAt: new Date().toISOString(),
    };
    this.users.set(user.id, user);
    return user;
  }

  update(id: string, data: Partial<User>): User | null {
    const user = this.users.get(id);
    if (!user) return null;
    const updated = { ...user, ...data, id };
    this.users.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.users.delete(id);
  }
}
