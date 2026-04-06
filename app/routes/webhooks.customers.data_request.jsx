import { authenticate } from "../shopify.server";

/**
 * GDPR Webhook: customers/data_request
 *
 * Triggered when a customer (or merchant on their behalf) requests
 * a copy of data collected by this app.
 *
 * This app stores NO personal customer data — only size chart
 * configurations scoped to the merchant shop. We acknowledge the
 * request and respond with 200 as required by Shopify.
 */
export const action = async ({ request }) => {
    const { shop, topic } = await authenticate.webhook(request);

    console.log(`[GDPR] Received ${topic} webhook for ${shop}`);

    // This app does not store any customer personal data.
    // No data export is needed.

    return new Response(null, { status: 200 });
};
