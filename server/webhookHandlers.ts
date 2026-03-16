import { getStripeSync } from './stripeClient';
import { storage } from './storage';

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string, uuid: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const sync = await getStripeSync();
    await sync.processWebhook(payload, signature, uuid);

    try {
      const event = JSON.parse(payload.toString());
      await WebhookHandlers.handleOrderEvents(event);
    } catch (err) {
      console.error("Error processing order webhook event:", err);
    }
  }

  static async handleOrderEvents(event: any): Promise<void> {
    if (event.type === "checkout.session.completed") {
      const session = event.data?.object;
      if (!session?.id) return;

      const order = await storage.getOrderByStripeSession(session.id);
      if (!order) return;

      console.log(`Updating order ${order.orderNumber} to paid status`);

      const shippingDetails = session.shipping_details || session.shipping;
      const shippingAddress = shippingDetails?.address ? {
        line1: shippingDetails.address.line1 || "",
        line2: shippingDetails.address.line2 || undefined,
        city: shippingDetails.address.city || "",
        state: shippingDetails.address.state || "",
        postalCode: shippingDetails.address.postal_code || "",
        country: shippingDetails.address.country || "",
      } : undefined;

      await storage.updateOrder(order.id, {
        orderStatus: "paid",
        fulfillmentStatus: "unfulfilled",
        customerEmail: session.customer_details?.email || order.customerEmail,
        customerName: session.customer_details?.name || order.customerName,
        shippingAddress: shippingAddress || order.shippingAddress,
        stripePaymentIntentId: session.payment_intent || undefined,
      });
    }
  }
}
