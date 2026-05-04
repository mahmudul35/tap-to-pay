import { Response, NextFunction } from 'express';
import { AuthRequest, UserRole } from '../types';

export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }

    next();
  };
};

// Check if user belongs to the organization they're trying to access
export const authorizeOrg = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated.' });
    return;
  }

  // Platform admins can access any organization
  if (req.user.role === UserRole.PLATFORM_ADMIN) {
    next();
    return;
  }

  const orgId = req.params.organizationId || req.body.organizationId;

  if (orgId && req.user.organizationId !== orgId) {
    res.status(403).json({ error: 'Access denied to this organization.' });
    return;
  }

  next();
};
