import mongoose, { Schema, Document } from 'mongoose';
import bcryptjs from 'bcryptjs';
import { UserRole } from '../types';

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  organizationId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      required: true,
      default: UserRole.OPERATOR,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash')) return;
  const salt = await bcryptjs.genSalt(12);
  this.passwordHash = await bcryptjs.hash(this.passwordHash, salt);
});

// Compare password method
userSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  return bcryptjs.compare(password, this.passwordHash);
};

// Remove password from JSON
userSchema.set('toJSON', {
  transform: (_doc: any, ret: Record<string, any>) => {
    ret.passwordHash = undefined;
    return ret;
  },
});

export const User = mongoose.model<IUser>('User', userSchema);
