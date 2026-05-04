import { Request, Response } from 'express';
import { Organization } from '../models';
import { AuthRequest, OrgStatus } from '../types';
import * as stripeService from '../services/stripe.service';

export const create = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, legalEntity, country, contactEmail } = req.body;

    // Create Stripe Connected Account
    const stripeAccount = await stripeService.createConnectedAccount(contactEmail, country);

    const org = new Organization({
      name,
      legalEntity,
      country,
      contactEmail,
      stripeAccountId: stripeAccount.id,
    });

    await org.save();
    res.status(201).json(org);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getAll = async (_req: Request, res: Response): Promise<void> => {
  try {
    const orgs = await Organization.find().sort({ createdAt: -1 });
    res.json(orgs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getById = async (req: Request, res: Response): Promise<void> => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org) {
      res.status(404).json({ error: 'Organization not found.' });
      return;
    }
    res.json(org);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const update = async (req: Request, res: Response): Promise<void> => {
  try {
    const org = await Organization.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!org) {
      res.status(404).json({ error: 'Organization not found.' });
      return;
    }
    res.json(org);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const disable = async (req: Request, res: Response): Promise<void> => {
  try {
    const org = await Organization.findByIdAndUpdate(
      req.params.id,
      { status: OrgStatus.DISABLED },
      { new: true }
    );
    if (!org) {
      res.status(404).json({ error: 'Organization not found.' });
      return;
    }
    res.json(org);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Generate Stripe onboarding link
export const getOnboardingLink = async (req: Request, res: Response): Promise<void> => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org || !org.stripeAccountId) {
      res.status(404).json({ error: 'Organization not found or not connected to Stripe.' });
      return;
    }

    const baseUrl = process.env.CORS_ORIGIN || 'http://localhost:5173';
    const accountLink = await stripeService.createAccountLink(
      org.stripeAccountId,
      `${baseUrl}/organizations/${org._id}/onboarding/refresh`,
      `${baseUrl}/organizations/${org._id}/onboarding/complete`
    );

    res.json({ url: accountLink.url });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
