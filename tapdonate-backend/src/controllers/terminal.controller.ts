import { Request, Response } from 'express';
import { Terminal, Organization } from '../models';
import { AuthRequest, UserRole } from '../types';
import * as stripeService from '../services/stripe.service';

export const register = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, readerSerial, location, organizationId, registrationCode } = req.body;

    const org = await Organization.findById(organizationId);
    if (!org || !org.stripeAccountId) {
      res.status(404).json({ error: 'Organization not found or not connected to Stripe.' });
      return;
    }

    // Create Stripe location if needed
    const stripeLocation = await stripeService.createLocation(
      location,
      {
        line1: location,
        city: 'City',
        country: org.country,
        postal_code: '00000',
      },
      org.stripeAccountId
    );

    // Register reader with Stripe
    const reader = await stripeService.registerReader(
      registrationCode,
      name,
      stripeLocation.id,
      org.stripeAccountId
    );

    const terminal = new Terminal({
      name,
      readerSerial,
      stripeReaderId: reader.id,
      stripeLocationId: stripeLocation.id,
      location,
      organizationId,
    });

    await terminal.save();
    res.status(201).json(terminal);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getAll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filter: Record<string, unknown> = {};

    if (req.user!.role !== UserRole.PLATFORM_ADMIN && req.user!.organizationId) {
      filter.organizationId = req.user!.organizationId;
    }

    if (req.query.organizationId) filter.organizationId = req.query.organizationId;
    if (req.query.status) filter.status = req.query.status;

    const terminals = await Terminal.find(filter)
      .populate('organizationId', 'name')
      .populate('campaignId', 'name')
      .sort({ createdAt: -1 });

    res.json(terminals);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getById = async (req: Request, res: Response): Promise<void> => {
  try {
    const terminal = await Terminal.findById(req.params.id)
      .populate('organizationId', 'name')
      .populate('campaignId');
    if (!terminal) {
      res.status(404).json({ error: 'Terminal not found.' });
      return;
    }
    res.json(terminal);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const update = async (req: Request, res: Response): Promise<void> => {
  try {
    const terminal = await Terminal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!terminal) {
      res.status(404).json({ error: 'Terminal not found.' });
      return;
    }
    res.json(terminal);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Generate connection token for terminal SDK
export const getConnectionToken = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const terminal = await Terminal.findById(req.params.id);
    if (!terminal) {
      res.status(404).json({ error: 'Terminal not found.' });
      return;
    }

    const org = await Organization.findById(terminal.organizationId);
    if (!org || !org.stripeAccountId) {
      res.status(404).json({ error: 'Organization not found.' });
      return;
    }

    const connectionToken = await stripeService.createConnectionToken(org.stripeAccountId);
    res.json({ secret: connectionToken.secret });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
