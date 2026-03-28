import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { sendSubscriptionConfirmEmail } from '@/lib/email';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.user_id;
        const plan = session.metadata?.plan as 'pro' | 'premium';
        if (!userId || !plan) break;

        const coinsMap: any = { pro: 500, premium: 9999 };
        await supabase.from('profiles').update({
          plan,
          coins: coinsMap[plan],
        }).eq('id', userId);

        await supabase.from('payments').insert({
          user_id: userId,
          amount_usd: (session.amount_total || 0) / 100,
          currency: session.currency?.toUpperCase() || 'USD',
          gateway: 'stripe',
          gateway_payment_id: session.payment_intent as string,
          gateway_reference: session.id,
          plan,
          status: 'paid',
          metadata: session.metadata, // Store all standardized metadata
        });

        await supabase.from('subscriptions').upsert({
          user_id: userId,
          plan,
          status: 'active',
          gateway: 'stripe',
          gateway_subscription_id: session.subscription as string,
          gateway_customer_id: session.customer as string,
        }, { onConflict: 'user_id' });

        const { data: user } = await supabase
          .from('profiles').select('email, full_name').eq('id', userId).single();
        if (user) {
          const planPrices: any = { pro: '$29/month', premium: '$79/month' };
          await sendSubscriptionConfirmEmail(
            user.email, user.full_name || 'Creator',
            plan.charAt(0).toUpperCase() + plan.slice(1),
            planPrices[plan]
          );
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        await supabase.from('subscriptions')
          .update({ status: 'cancelled' })
          .eq('gateway_subscription_id', sub.id);
        
        const { data: dbSub } = await supabase
          .from('subscriptions').select('user_id').eq('gateway_subscription_id', sub.id).single();
        
        if (dbSub) {
          await supabase.from('profiles').update({ plan: 'free' }).eq('id', dbSub.user_id);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        await supabase.from('subscriptions')
          .update({ status: 'past_due' })
          .eq('gateway_subscription_id', invoice.subscription as string);
        break;
      }
    }
  } catch (err) {
    console.error('Webhook processing error:', err);
  }

  return NextResponse.json({ received: true });
}
