import mongoose, { Schema, Document } from 'mongoose';
import { TerminalStatus } from '../types';

export interface ITerminal extends Document {
  name: string;
  readerSerial: string;
  stripeReaderId?: string;
  stripeLocationId?: string;
  location: string;
  organizationId: mongoose.Types.ObjectId;
  campaignId?: mongoose.Types.ObjectId;
  status: TerminalStatus;
  batteryLevel?: number;
  lastPaymentAt?: Date;
  lastHeartbeatAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const terminalSchema = new Schema<ITerminal>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    readerSerial: {
      type: String,
      required: true,
      unique: true,
    },
    stripeReaderId: {
      type: String,
    },
    stripeLocationId: {
      type: String,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: 'Campaign',
    },
    status: {
      type: String,
      enum: Object.values(TerminalStatus),
      default: TerminalStatus.OFFLINE,
    },
    batteryLevel: {
      type: Number,
      min: 0,
      max: 100,
    },
    lastPaymentAt: Date,
    lastHeartbeatAt: Date,
  },
  {
    timestamps: true,
  }
);

terminalSchema.index({ organizationId: 1 });
terminalSchema.index({ status: 1 });

export const Terminal = mongoose.model<ITerminal>('Terminal', terminalSchema);
