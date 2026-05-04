import { Request, Response } from 'express';
import { Transaction, Terminal } from '../models';
import { TransactionStatus, SocketEvent } from '../types';
import { constructWebhookEvent } from '../services/stripe.service';
import { emitToOrg } from '../socket';

export const handleStripeWebhook = async (req: Request, res: Response): Promise<void> => {
  const signature = req.headers['stripe-signature'] as string;

  try {
    const event = constructWebhookEvent(req.body, signature);

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as any;
        const transaction = await Transaction.findOne({
          stripePaymentIntentId: paymentIntent.id,
        });

        if (transaction) {
          transaction.status = TransactionStatus.SUCCEEDED;
          await transaction.save();

          // Update terminal last payment time
          await Terminal.findByIdAndUpdate(transaction.terminalId, {
            lastPaymentAt: new Date(),
          });

          // Emit real-time success event
          emitToOrg(transaction.organizationId.toString(), SocketEvent.PAYMENT_SUCCESS, {
            transactionId: transaction._id,
            amount: transaction.amount,
            currency: transaction.currency,
          });
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as any;
        const transaction = await Transaction.findOne({
          stripePaymentIntentId: paymentIntent.id,
        });

        if (transaction) {
          transaction.status = TransactionStatus.FAILED;
          transaction.failureReason =
            paymentIntent.last_payment_error?.message || 'Payment failed';
          await transaction.save();

          emitToOrg(transaction.organizationId.toString(), SocketEvent.PAYMENT_FAILED, {
            transactionId: transaction._id,
            reason: transaction.failureReason,
          });
        }
        break;
      }

      case 'terminal.reader.action_succeeded': {
        console.log('Reader action succeeded:', event.data.object);
        break;
      }

      case 'terminal.reader.action_failed': {
        console.log('Reader action failed:', event.data.object);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error.message);
    res.status(400).json({ error: `Webhook Error: ${error.message}` });
  }
};
