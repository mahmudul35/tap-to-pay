import { Router } from 'express';
import { body } from 'express-validator';
import * as terminalController from '../controllers/terminal.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);

router.post(
  '/register',
  authorize(UserRole.PLATFORM_ADMIN, UserRole.ORG_ADMIN),
  [
    body('name').trim().notEmpty(),
    body('readerSerial').trim().notEmpty(),
    body('location').trim().notEmpty(),
    body('organizationId').isMongoId(),
    body('registrationCode').trim().notEmpty(),
  ],
  terminalController.register
);

router.get('/', terminalController.getAll);

router.get('/:id', terminalController.getById);

router.put('/:id', authorize(UserRole.PLATFORM_ADMIN, UserRole.ORG_ADMIN), terminalController.update);

router.get('/:id/connection-token', terminalController.getConnectionToken);

export default router;
