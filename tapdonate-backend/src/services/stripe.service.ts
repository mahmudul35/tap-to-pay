import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// ==================== CONNECT ====================

export const createConnectedAccount = async (email: string, country: string) => {
  return stripe.accounts.create({
    type: 'express',
    country,
    email,
    capabilities: {
      card_payments: { requested: true },
      transfers: { requested: true },
    },
  });
};

export const createAccountLink = async (
  accountId: string,
  refreshUrl: string,
  returnUrl: string
) => {
  return stripe.accountLinks.create({
    account: accountId,
    refresh_url: refreshUrl,
    return_url: returnUrl,
    type: 'account_onboarding',
  });
};

export const getAccountStatus = async (accountId: string) => {
  return stripe.accounts.retrieve(accountId);
};

// ==================== TERMINAL ====================

export const createLocation = async (
  displayName: string,
  address: { line1: string; city: string; country: string; postal_code: string },
  stripeAccount: string
) => {
  return stripe.terminal.locations.create(
    { display_name: displayName, address },
    { stripeAccount }
  );
};

export const registerReader = async (
  registrationCode: string,
  label: string,
  locationId: string,
  stripeAccount: string
) => {
  return stripe.terminal.readers.create(
    { registration_code: registrationCode, label, location: locationId },
    { stripeAccount }
  );
};

export const createConnectionToken = async (stripeAccount: string) => {
  return stripe.terminal.connectionTokens.create({}, { stripeAccount });
};

// ==================== PAYMENTS ====================

export const createPaymentIntent = async (
  amount: number,
  currency: string,
  stripeAccount: string,
  metadata: Record<string, string>
) => {
  return stripe.paymentIntents.create(
    {
      amount: Math.round(amount * 100),
      currency,
      payment_method_types: ['card_present'],
      capture_method: 'automatic',
      metadata,
    },
    { stripeAccount }
  );
};

export const processPaymentOnReader = async (
  readerId: string,
  paymentIntentId: string,
  stripeAccount: string
) => {
  return stripe.terminal.readers.processPaymentIntent(
    readerId,
    { payment_intent: paymentIntentId },
    { stripeAccount }
  );
};

export const cancelReaderAction = async (readerId: string, stripeAccount: string) => {
  return stripe.terminal.readers.cancelAction(readerId, {}, { stripeAccount });
};

// ==================== WEBHOOKS ====================

export const constructWebhookEvent = (payload: string | Buffer, signature: string) => {
  return stripe.webhooks.constructEvent(
    payload,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  );
};

export default stripe;
