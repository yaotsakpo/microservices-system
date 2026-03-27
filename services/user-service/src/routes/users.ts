import { Router, Request, Response } from 'express';
import { UserService } from '../services/user-service';

export function userRoutes(): Router {
  const router = Router();
  const userService = new UserService();

  router.get('/', (_req: Request, res: Response) => {
    const users = userService.getAll();
    res.json({ count: users.length, users });
  });

  router.get('/:id', (req: Request, res: Response) => {
    const user = userService.getById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  });

  router.post('/', (req: Request, res: Response) => {
    const { email, name, role } = req.body;
    if (!email || !name) {
      return res.status(400).json({ error: 'Email and name are required' });
    }
    const user = userService.create({ email, name, role });
    res.status(201).json(user);
  });

  router.put('/:id', (req: Request, res: Response) => {
    const updated = userService.update(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(updated);
  });

  router.delete('/:id', (req: Request, res: Response) => {
    const success = userService.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted' });
  });

  return router;
}
