import mongoose, { Schema, Document } from 'mongoose';
import { TransactionStatus, SupportedCurrency } from '../types';

export interface ITransaction extends Document {
  amount: number;
  currency: SupportedCurrency;
  organizationId: mongoose.Types.ObjectId;
  terminalId: mongoose.Types.ObjectId;
  campaignId: mongoose.Types.ObjectId;
  stripePaymentIntentId: string;
  status: TransactionStatus;
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      lowercase: true,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    terminalId: {
      type: Schema.Types.ObjectId,
      ref: 'Terminal',
      required: true,
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    stripePaymentIntentId: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: Object.values(TransactionStatus),
      default: TransactionStatus.PENDING,
    },
    failureReason: String,
  },
  {
    timestamps: true,
  }
);

transactionSchema.index({ organizationId: 1, createdAt: -1 });
transactionSchema.index({ terminalId: 1, createdAt: -1 });
transactionSchema.index({ campaignId: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ stripePaymentIntentId: 1 });

export const Transaction = mongoose.model<ITransaction>('Transaction', transactionSchema);
