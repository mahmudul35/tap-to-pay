import mongoose, { Schema, Document } from 'mongoose';
import { OrgStatus } from '../types';

export interface IOrganization extends Document {
  name: string;
  legalEntity: string;
  stripeAccountId?: string;
  country: string;
  contactEmail: string;
  status: OrgStatus;
  logo?: string;
  theme?: {
    backgroundColor?: string;
    buttonColor?: string;
    thankYouImage?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<IOrganization>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    legalEntity: {
      type: String,
      required: true,
      trim: true,
    },
    stripeAccountId: {
      type: String,
    },
    country: {
      type: String,
      required: true,
      uppercase: true,
      minlength: 2,
      maxlength: 2,
    },
    contactEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(OrgStatus),
      default: OrgStatus.ACTIVE,
    },
    logo: String,
    theme: {
      backgroundColor: String,
      buttonColor: String,
      thankYouImage: String,
    },
  },
  {
    timestamps: true,
  }
);

export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);
