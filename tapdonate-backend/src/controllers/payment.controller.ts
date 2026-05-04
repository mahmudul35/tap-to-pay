import { Request, Response } from 'express';
import { Transaction, Terminal, Organization, Campaign } from '../models';
import { AuthRequest, TransactionStatus, SocketEvent } from '../types';
import * as stripeService from '../services/stripe.service';
import { emitToOrg } from '../socket';

// Create payment intent and process on reader
export const createPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { amount, currency, terminalId, campaignId } = req.body;

    const terminal = await Terminal.findById(terminalId);
    if (!terminal || !terminal.stripeReaderId) {
      res.status(404).json({ error: 'Terminal not found or not connected.' });
      return;
    }

    const org = await Organization.findById(terminal.organizationId);
    if (!org || !org.stripeAccountId) {
      res.status(404).json({ error: 'Organization not found.' });
      return;
    }

    // Create payment intent on connected account
    const paymentIntent = await stripeService.createPaymentIntent(
      amount,
      currency,
      org.stripeAccountId,
      {
        organizationId: terminal.organizationId.toString(),
        terminalId: terminalId,
        campaignId: campaignId,
      }
    );

    // Save transaction
    const transaction = new Transaction({
      amount,
      currency,
      organizationId: terminal.organizationId,
      terminalId,
      campaignId,
      stripePaymentIntentId: paymentIntent.id,
      status: TransactionStatus.PENDING,
    });
    await transaction.save();

    // Process on reader
    await stripeService.processPaymentOnReader(
      terminal.stripeReaderId,
      paymentIntent.id,
      org.stripeAccountId
    );

    // Emit real-time event
    emitToOrg(terminal.organizationId.toString(), SocketEvent.PAYMENT_PROCESSING, {
      transactionId: transaction._id,
      amount,
      currency,
      terminalName: terminal.name,
    });

    res.status(201).json({
      transaction,
      paymentIntentId: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Cancel payment on reader
export const cancelPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { terminalId } = req.body;

    const terminal = await Terminal.findById(terminalId);
    if (!terminal || !terminal.stripeReaderId) {
      res.status(404).json({ error: 'Terminal not found.' });
      return;
    }

    const org = await Organization.findById(terminal.organizationId);
    if (!org || !org.stripeAccountId) {
      res.status(404).json({ error: 'Organization not found.' });
      return;
    }

    await stripeService.cancelReaderAction(terminal.stripeReaderId, org.stripeAccountId);
    res.json({ message: 'Payment cancelled.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Get transactions with filters
export const getTransactions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filter: Record<string, unknown> = {};

    if (req.user!.organizationId) {
      filter.organizationId = req.user!.organizationId;
    }
    if (req.query.organizationId) filter.organizationId = req.query.organizationId;
    if (req.query.terminalId) filter.terminalId = req.query.terminalId;
    if (req.query.campaignId) filter.campaignId = req.query.campaignId;
    if (req.query.status) filter.status = req.query.status;

    // Date range filter
    if (req.query.startDate || req.query.endDate) {
      filter.createdAt = {};
      if (req.query.startDate) (filter.createdAt as any).$gte = new Date(req.query.startDate as string);
      if (req.query.endDate) (filter.createdAt as any).$lte = new Date(req.query.endDate as string);
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate('organizationId', 'name')
        .populate('terminalId', 'name')
        .populate('campaignId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments(filter),
    ]);

    res.json({
      transactions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Dashboard metrics
export const getMetrics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orgId = req.query.organizationId || req.user!.organizationId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const matchFilter: Record<string, unknown> = {
      createdAt: { $gte: today },
      status: TransactionStatus.SUCCEEDED,
    };
    if (orgId) matchFilter.organizationId = orgId;

    const [metrics] = await Transaction.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          transactionCount: { $sum: 1 },
        },
      },
    ]);

    const totalTransactionsToday = await Transaction.countDocuments({
      ...matchFilter,
      status: { $in: [TransactionStatus.SUCCEEDED, TransactionStatus.FAILED] },
    });

    const successCount = metrics?.transactionCount || 0;
    const successRate = totalTransactionsToday > 0 ? (successCount / totalTransactionsToday) * 100 : 0;

    res.json({
      todayTotal: metrics?.totalAmount || 0,
      transactionCount: successCount,
      successRate: Math.round(successRate * 100) / 100,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
