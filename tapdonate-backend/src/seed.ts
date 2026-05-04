/**
 * Seed script - Inserts test data directly into MongoDB
 * Run: npx ts-node src/seed.ts
 */
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { User } from './models/User';
import { Organization } from './models/Organization';
import { Campaign } from './models/Campaign';
import { Terminal } from './models/Terminal';
import { Transaction } from './models/Transaction';
import {
  UserRole,
  OrgStatus,
  CampaignStatus,
  TerminalStatus,
  TransactionStatus,
} from './types';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/tapdonate';

async function seed() {
  console.log('🔌 Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected!\n');

  // ── Clean existing data ──
  console.log('🧹 Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Organization.deleteMany({}),
    Campaign.deleteMany({}),
    Terminal.deleteMany({}),
    Transaction.deleteMany({}),
  ]);
  console.log('✅ Cleared!\n');

  // ── 1. Organizations ──
  console.log('🏢 Creating organizations...');
  const org1 = await Organization.create({
    name: 'Caritas Italia',
    legalEntity: 'Caritas Italiana SRL',
    stripeAccountId: 'acct_test_placeholder_1', // Replace with real Stripe account later
    country: 'IT',
    contactEmail: 'info@caritas-test.it',
    status: OrgStatus.ACTIVE,
    theme: {
      backgroundColor: '#FFFFFF',
      buttonColor: '#2D5BFF',
    },
  });

  const org2 = await Organization.create({
    name: 'Berlin Community Fund',
    legalEntity: 'Berlin Community Fund e.V.',
    stripeAccountId: 'acct_test_placeholder_2',
    country: 'DE',
    contactEmail: 'info@berlinfund-test.de',
    status: OrgStatus.ACTIVE,
    theme: {
      backgroundColor: '#FFFFFF',
      buttonColor: '#10B981',
    },
  });

  console.log(`  ✅ ${org1.name} (${org1._id})`);
  console.log(`  ✅ ${org2.name} (${org2._id})\n`);

  // ── 2. Users ──
  console.log('👤 Creating users...');

  // Platform admin (no org)
  const admin = await User.create({
    email: 'admin@tapdonate.eu',
    passwordHash: 'Admin123!',  // Will be hashed by pre-save hook
    name: 'Platform Admin',
    role: UserRole.PLATFORM_ADMIN,
  });

  // Org admin for Caritas
  const orgAdmin1 = await User.create({
    email: 'admin@caritas-test.it',
    passwordHash: 'OrgAdmin123!',
    name: 'Marco Rossi',
    role: UserRole.ORG_ADMIN,
    organizationId: org1._id,
  });

  // Org admin for Berlin
  const orgAdmin2 = await User.create({
    email: 'admin@berlinfund-test.de',
    passwordHash: 'OrgAdmin123!',
    name: 'Anna Schmidt',
    role: UserRole.ORG_ADMIN,
    organizationId: org2._id,
  });

  // Operator for Caritas
  const operator1 = await User.create({
    email: 'operator@caritas-test.it',
    passwordHash: 'Operator123!',
    name: 'Luigi Bianchi',
    role: UserRole.OPERATOR,
    organizationId: org1._id,
  });

  console.log(`  ✅ ${admin.name} (${admin.email}) - PLATFORM_ADMIN`);
  console.log(`  ✅ ${orgAdmin1.name} (${orgAdmin1.email}) - ORG_ADMIN`);
  console.log(`  ✅ ${orgAdmin2.name} (${orgAdmin2.email}) - ORG_ADMIN`);
  console.log(`  ✅ ${operator1.name} (${operator1.email}) - OPERATOR\n`);

  // ── 3. Campaigns ──
  console.log('📋 Creating campaigns...');

  const campaign1 = await Campaign.create({
    name: 'Sunday Mass Collection',
    description: 'Weekly donation collection during Sunday mass',
    goalAmount: 5000,
    currency: 'eur',
    startDate: new Date('2026-01-01'),
    endDate: new Date('2026-12-31'),
    status: CampaignStatus.ACTIVE,
    organizationId: org1._id,
    amountOptions: [5, 10, 20, 50],
    customAmountEnabled: true,
    customAmountMin: 1,
    customAmountMax: 500,
  });

  const campaign2 = await Campaign.create({
    name: 'Earthquake Relief Fund',
    description: 'Emergency fund for earthquake victims',
    goalAmount: 50000,
    currency: 'eur',
    startDate: new Date('2026-03-01'),
    status: CampaignStatus.ACTIVE,
    organizationId: org1._id,
    amountOptions: [10, 25, 50, 100],
    customAmountEnabled: true,
    customAmountMin: 5,
    customAmountMax: 1000,
  });

  const campaign3 = await Campaign.create({
    name: 'Community Kitchen',
    description: 'Fund meals for the homeless in Berlin',
    goalAmount: 10000,
    currency: 'eur',
    startDate: new Date('2026-04-01'),
    endDate: new Date('2026-09-30'),
    status: CampaignStatus.ACTIVE,
    organizationId: org2._id,
    amountOptions: [5, 10, 20, 50],
    customAmountEnabled: true,
  });

  const campaignDraft = await Campaign.create({
    name: 'Christmas Charity Gala',
    description: 'Annual Christmas charity event',
    goalAmount: 25000,
    currency: 'eur',
    startDate: new Date('2026-12-01'),
    endDate: new Date('2026-12-25'),
    status: CampaignStatus.DRAFT,
    organizationId: org1._id,
  });

  console.log(`  ✅ ${campaign1.name} (ACTIVE)`);
  console.log(`  ✅ ${campaign2.name} (ACTIVE)`);
  console.log(`  ✅ ${campaign3.name} (ACTIVE)`);
  console.log(`  ✅ ${campaignDraft.name} (DRAFT)\n`);

  // ── 4. Terminals ──
  console.log('📱 Creating terminals...');

  const terminal1 = await Terminal.create({
    name: 'Main Entrance Terminal',
    readerSerial: 'STRM2_TEST_001',
    stripeReaderId: 'tmr_test_placeholder_1',
    stripeLocationId: 'tml_test_placeholder_1',
    location: 'Rome Cathedral - Main Entrance',
    organizationId: org1._id,
    campaignId: campaign1._id,
    status: TerminalStatus.ONLINE,
    batteryLevel: 85,
    lastPaymentAt: new Date(),
    lastHeartbeatAt: new Date(),
  });

  const terminal2 = await Terminal.create({
    name: 'Side Chapel Terminal',
    readerSerial: 'STRM2_TEST_002',
    stripeReaderId: 'tmr_test_placeholder_2',
    stripeLocationId: 'tml_test_placeholder_1',
    location: 'Rome Cathedral - Side Chapel',
    organizationId: org1._id,
    campaignId: campaign2._id,
    status: TerminalStatus.ONLINE,
    batteryLevel: 62,
    lastHeartbeatAt: new Date(),
  });

  const terminal3 = await Terminal.create({
    name: 'Berlin Office Terminal',
    readerSerial: 'STRM2_TEST_003',
    stripeReaderId: 'tmr_test_placeholder_3',
    stripeLocationId: 'tml_test_placeholder_2',
    location: 'Berlin Community Office',
    organizationId: org2._id,
    campaignId: campaign3._id,
    status: TerminalStatus.OFFLINE,
    batteryLevel: 15,
  });

  console.log(`  ✅ ${terminal1.name} (ONLINE, ${terminal1.readerSerial})`);
  console.log(`  ✅ ${terminal2.name} (ONLINE, ${terminal2.readerSerial})`);
  console.log(`  ✅ ${terminal3.name} (OFFLINE, ${terminal3.readerSerial})\n`);

  // ── 5. Sample Transactions ──
  console.log('💳 Creating sample transactions...');

  const transactions = [];
  const now = new Date();

  // Today's successful transactions
  for (let i = 0; i < 8; i++) {
    const amount = [500, 1000, 2000, 5000][Math.floor(Math.random() * 4)]; // in cents
    const hoursAgo = Math.floor(Math.random() * 12);
    const txDate = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);

    transactions.push({
      amount,
      currency: 'eur',
      organizationId: org1._id,
      terminalId: i % 2 === 0 ? terminal1._id : terminal2._id,
      campaignId: i % 2 === 0 ? campaign1._id : campaign2._id,
      stripePaymentIntentId: `pi_test_seed_${Date.now()}_${i}`,
      status: TransactionStatus.SUCCEEDED,
      createdAt: txDate,
    });
  }

  // A failed transaction
  transactions.push({
    amount: 2000,
    currency: 'eur',
    organizationId: org1._id,
    terminalId: terminal1._id,
    campaignId: campaign1._id,
    stripePaymentIntentId: `pi_test_seed_failed_1`,
    status: TransactionStatus.FAILED,
    failureReason: 'Card declined - insufficient funds',
    createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
  });

  // Berlin org transactions
  for (let i = 0; i < 3; i++) {
    transactions.push({
      amount: [1000, 2000, 5000][i],
      currency: 'eur',
      organizationId: org2._id,
      terminalId: terminal3._id,
      campaignId: campaign3._id,
      stripePaymentIntentId: `pi_test_seed_berlin_${i}`,
      status: TransactionStatus.SUCCEEDED,
      createdAt: new Date(now.getTime() - i * 3 * 60 * 60 * 1000),
    });
  }

  await Transaction.insertMany(transactions);
  console.log(`  ✅ ${transactions.length} transactions created\n`);

  // ── Summary ──
  console.log('═══════════════════════════════════════════');
  console.log('  SEED DATA COMPLETE');
  console.log('═══════════════════════════════════════════');
  console.log('');
  console.log('  📧 Login Credentials:');
  console.log('  ─────────────────────');
  console.log('  Platform Admin:  admin@tapdonate.eu / Admin123!');
  console.log('  Org Admin (IT):  admin@caritas-test.it / OrgAdmin123!');
  console.log('  Org Admin (DE):  admin@berlinfund-test.de / OrgAdmin123!');
  console.log('  Operator (IT):   operator@caritas-test.it / Operator123!');
  console.log('');
  console.log('  🏢 Organizations: 2');
  console.log('  📋 Campaigns: 4 (3 active, 1 draft)');
  console.log('  📱 Terminals: 3 (2 online, 1 offline)');
  console.log(`  💳 Transactions: ${transactions.length}`);
  console.log('═══════════════════════════════════════════');

  await mongoose.disconnect();
  console.log('\n🔌 Disconnected from MongoDB.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
