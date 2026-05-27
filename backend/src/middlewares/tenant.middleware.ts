import { Request, Response, NextFunction } from 'express';

export const checkTenant = (req: Request, res: Response, next: NextFunction) => {
  if (!req.organizationId) {
    return res.status(403).json({ message: 'Organization context missing' });
  }
  next();
};
