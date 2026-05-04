import { Router } from 'express';
import { body } from 'express-validator';
import * as orgController from '../controllers/organization.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize(UserRole.PLATFORM_ADMIN),
  [
    body('name').trim().notEmpty(),
    body('legalEntity').trim().notEmpty(),
    body('country').isLength({ min: 2, max: 2 }).toUpperCase(),
    body('contactEmail').isEmail().normalizeEmail(),
  ],
  orgController.create
);

router.get('/', authorize(UserRole.PLATFORM_ADMIN, UserRole.ORG_ADMIN), orgController.getAll);

router.get('/:id', authorize(UserRole.PLATFORM_ADMIN, UserRole.ORG_ADMIN), orgController.getById);

router.put('/:id', authorize(UserRole.PLATFORM_ADMIN), orgController.update);

router.patch('/:id/disable', authorize(UserRole.PLATFORM_ADMIN), orgController.disable);

router.get('/:id/onboarding-link', authorize(UserRole.PLATFORM_ADMIN), orgController.getOnboardingLink);

export default router;
