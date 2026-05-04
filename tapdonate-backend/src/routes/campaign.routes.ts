import { Router } from 'express';
import { body } from 'express-validator';
import * as campaignController from '../controllers/campaign.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize(UserRole.PLATFORM_ADMIN, UserRole.ORG_ADMIN),
  [
    body('name').trim().notEmpty(),
    body('goalAmount').isNumeric().custom((v) => v > 0),
    body('currency').isIn(['eur', 'gbp', 'chf']),
    body('startDate').isISO8601(),
    body('organizationId').isMongoId(),
  ],
  campaignController.create
);

router.get('/', campaignController.getAll);

router.get('/:id', campaignController.getById);

router.put(
  '/:id',
  authorize(UserRole.PLATFORM_ADMIN, UserRole.ORG_ADMIN),
  campaignController.update
);

router.delete(
  '/:id',
  authorize(UserRole.PLATFORM_ADMIN),
  campaignController.remove
);

export default router;
