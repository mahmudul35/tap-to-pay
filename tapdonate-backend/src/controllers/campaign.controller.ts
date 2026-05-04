import { Request, Response } from 'express';
import { Campaign } from '../models';
import { AuthRequest, UserRole, SocketEvent } from '../types';
import { emitToOrg } from '../socket';

export const create = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const campaign = new Campaign(req.body);
    await campaign.save();
    res.status(201).json(campaign);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getAll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filter: Record<string, unknown> = {};

    // Org admins/operators can only see their own campaigns
    if (req.user!.role !== UserRole.PLATFORM_ADMIN && req.user!.organizationId) {
      filter.organizationId = req.user!.organizationId;
    }

    // Optional query filters
    if (req.query.status) filter.status = req.query.status;
    if (req.query.organizationId) filter.organizationId = req.query.organizationId;

    const campaigns = await Campaign.find(filter)
      .populate('organizationId', 'name')
      .sort({ createdAt: -1 });

    res.json(campaigns);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getById = async (req: Request, res: Response): Promise<void> => {
  try {
    const campaign = await Campaign.findById(req.params.id).populate('organizationId', 'name');
    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found.' });
      return;
    }
    res.json(campaign);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const update = async (req: Request, res: Response): Promise<void> => {
  try {
    const campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found.' });
      return;
    }

    // Notify terminals about campaign update
    emitToOrg(campaign.organizationId.toString(), SocketEvent.CAMPAIGN_UPDATED, campaign);

    res.json(campaign);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  try {
    const campaign = await Campaign.findByIdAndDelete(req.params.id);
    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found.' });
      return;
    }
    res.json({ message: 'Campaign deleted.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
