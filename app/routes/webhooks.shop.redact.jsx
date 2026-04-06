import { authenticate } from "../shopify.server";
import db from "../db.server";

/**
 * GDPR Webhook: shop/redact
 *
 * Triggered 48 hours after a merchant uninstalls the app.
 * All shop-related data must be permanently deleted.
 *
 * This handler deletes all SizeCharts and Sessions associated
 * with the shop from the database.
 */
export const action = async ({ request }) => {
    const { shop, topic } = await authenticate.webhook(request);

    console.log(`[GDPR] Received ${topic} webhook for ${shop}`);

    try {
        // Delete all size charts belonging to this shop
        await db.sizeChart.deleteMany({ where: { shop } });

        // Delete all sessions belonging to this shop
        await db.session.deleteMany({ where: { shop } });

        console.log(`[GDPR] Successfully deleted all data for shop: ${shop}`);
    } catch (error) {
        console.error(`[GDPR] Error deleting data for shop ${shop}:`, error);
        // Return 500 so Shopify will retry the webhook
        return new Response("Internal Server Error", { status: 500 });
    }

    return new Response(null, { status: 200 });
};
