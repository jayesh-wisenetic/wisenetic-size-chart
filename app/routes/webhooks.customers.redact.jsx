import { authenticate } from "../shopify.server";

/**
 * GDPR Webhook: customers/redact
 *
 * Triggered when Shopify requests deletion of a customer's data.
 *
 * This app stores NO personal customer data — only size chart
 * configurations scoped to the merchant shop. We acknowledge the
 * request and respond with 200 as required by Shopify.
 */
export const action = async ({ request }) => {
    const { shop, topic } = await authenticate.webhook(request);

    console.log(`[GDPR] Received ${topic} webhook for ${shop}`);

    // This app does not store any customer personal data.
    // No data deletion is needed.

    return new Response(null, { status: 200 });
};
