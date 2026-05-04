import { Router } from 'express';
import { body } from 'express-validator';
import * as paymentController from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post(
  '/create',
  [
    body('amount').isNumeric().custom((v) => v > 0),
    body('currency').isIn(['eur', 'gbp', 'chf']),
    body('terminalId').isMongoId(),
    body('campaignId').isMongoId(),
  ],
  paymentController.createPayment
);

router.post('/cancel', paymentController.cancelPayment);

router.get('/transactions', paymentController.getTransactions);

router.get('/metrics', paymentController.getMetrics);

export default router;
