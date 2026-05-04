import mongoose, { Schema, Document } from 'mongoose';
import { CampaignStatus, SupportedCurrency } from '../types';

export interface ICampaign extends Document {
  name: string;
  description?: string;
  goalAmount: number;
  currency: SupportedCurrency;
  startDate: Date;
  endDate?: Date;
  status: CampaignStatus;
  organizationId: mongoose.Types.ObjectId;
  amountOptions: number[];
  customAmountEnabled: boolean;
  customAmountMin: number;
  customAmountMax: number;
  createdAt: Date;
  updatedAt: Date;
}

const campaignSchema = new Schema<ICampaign>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    goalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      lowercase: true,
      default: 'eur',
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: Object.values(CampaignStatus),
      default: CampaignStatus.DRAFT,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    amountOptions: {
      type: [Number],
      default: [5, 10, 20, 50],
    },
    customAmountEnabled: {
      type: Boolean,
      default: true,
    },
    customAmountMin: {
      type: Number,
      default: 1,
    },
    customAmountMax: {
      type: Number,
      default: 500,
    },
  },
  {
    timestamps: true,
  }
);

campaignSchema.index({ organizationId: 1, status: 1 });

export const Campaign = mongoose.model<ICampaign>('Campaign', campaignSchema);
