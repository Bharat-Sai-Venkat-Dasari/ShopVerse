import { generateId } from '../utils/format';
import { simulateDelay } from './storageService';

export const PAYMENT_METHODS = [
  {
    id: 'upi',
    label: 'UPI (Simulated)',
    description: 'Select a simulated UPI handle — no real UPI PIN required.',
    options: ['demo@novapay', 'rahul.sharma@okaxis', 'priya@ybl'],
  },
  {
    id: 'card_credit',
    label: 'Credit Card (Simulated)',
    description: 'Pre-configured demonstration card profile — no real card number needed.',
    options: ['NovaBank Platinum •••• 4242', 'Horizon Rewards •••• 8810'],
  },
  {
    id: 'card_debit',
    label: 'Debit Card (Simulated)',
    description: 'Pre-configured demonstration debit profile — no CVV required.',
    options: ['MetroBank Classic •••• 5519', 'State Demo Debit •••• 3011'],
  },
  {
    id: 'netbanking',
    label: 'Net Banking (Simulated)',
    description: 'Simulated bank authorization portal — no real password collected.',
    options: ['Nova National Bank', 'Indus Demo Bank', 'Bharat Digital Bank'],
  },
  {
    id: 'wallet',
    label: 'NovaPay Wallet (Simulated)',
    description: 'Instant demo wallet balance deduction.',
    options: ['NovaPay Demo Wallet (Balance: ₹50,000)'],
  },
  {
    id: 'cod',
    label: 'Cash on Delivery (COD)',
    description: 'Pay in cash or UPI upon delivery (Demo Logistics).',
    options: ['Pay at Doorstep'],
  },
];

export const paymentService = {
  async processSimulatedPayment({ method, option, amount, simulateFailure = false }) {
    await simulateDelay(45);

    if (simulateFailure) {
      return {
        success: false,
        transactionId: null,
        status: 'Failed',
        error: 'Simulated payment gateway declined the transaction. Please retry or choose another method.',
      };
    }

    const isCod = method === 'cod';
    return {
      success: true,
      transactionId: generateId('PAY'),
      method,
      methodOption: option || '',
      amount: Math.round(Number(amount || 0)),
      status: isCod ? 'Pending on Delivery' : 'Paid',
      paidAt: new Date().toISOString(),
    };
  },
};
