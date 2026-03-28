/**
 * Payment Metadata System
 * Standardizes metadata for all payment gateways (Stripe, Paystack, Flutterwave)
 */
export const getPaymentMetadata = (userId: string, plan: string) => ({
  app: 'CreatorBrain',
  user_id: userId,
  plan: plan, // e.g. 'pro', 'premium'
});

/**
 * Flutterwave Integration Helper
 */
export async function initializeFlutterwavePayment(email: string, amount: number, userId: string, plan: string) {
  const metadata = getPaymentMetadata(userId, plan);
  
  const res = await fetch('https://api.flutterwave.com/v3/payments', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tx_ref: `cb-${Date.now()}`,
      amount: amount,
      currency: 'NGN',
      redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?success=true`,
      customer: {
        email: email,
      },
      meta: metadata,
      customizations: {
        title: 'CreatorBrain Subscription',
        logo: 'https://creatorbrain.ai/logo.png',
      },
    }),
  });

  const data = await res.json();
  if (data.status !== 'success') throw new Error(data.message);
  return data.data.link;
}
