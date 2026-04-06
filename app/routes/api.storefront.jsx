import { json } from "@remix-run/node";
import prisma from "../db.server";

/**
 * Helper to parse collection IDs from the request parameter.
 * Handles URL-encoded JSON arrays and fallback for comma-separated GIDs.
 * 
 * @param {string|null} param - The raw collection_ids query parameter
 * @returns {string[]} An array of decoded GIDs
 */
function parseCollectionIds(param) {
    if (!param) return [];

    try {
        const decoded = decodeURIComponent(param);
        // Normalize to valid JSON (handle single quotes if present)
        const jsonFormatted = decoded.replace(/'/g, '"');
        const parsed = JSON.parse(jsonFormatted);
        return Array.isArray(parsed) ? parsed : [parsed];
    } catch (error) {
        console.warn("[SizeChart] Falling back to manual collection ID parsing:", error.message);

        // Fallback for comma-separated or raw GIDs
        return param
            .split(",")
            .map(id => id.trim().replace(/['"\[\]]/g, ""))
            .filter(id => id.startsWith("gid://"));
    }
}

/**
 * App Proxy loader for fetching size chart data and shop settings.
 * Responds to requests from the storefront theme app extension.
 */
export const loader = async ({ request }) => {
    try {
        const url = new URL(request.url);
        const shop = url.searchParams.get("shop");
        const productId = url.searchParams.get("product_id");
        const rawCollectionIds = url.searchParams.get("collection_ids");

        if (!shop || !productId) {
            return json(
                { chart: null, error: "Missing shop or product_id" },
                { status: 400 }
            );
        }

        // Normalize shop domain (e.g., "my-shop" -> "my-shop.myshopify.com")
        const normalizedShop = shop.includes(".") ? shop : `${shop}.myshopify.com`;
        const collectionIds = parseCollectionIds(rawCollectionIds);

        console.log(`[SizeChart] Proxy request for ${productId} on ${normalizedShop}`);

        // 1. Prioritize direct product assignment
        let assignment = await prisma.assignment.findFirst({
            where: {
                product_id: productId,
                chart: { shop_id: normalizedShop }
            },
            include: { chart: true }
        });

        // 2. Fallback to collection-based assignments
        if (!assignment && collectionIds.length > 0) {
            assignment = await prisma.assignment.findFirst({
                where: {
                    collection_id: { in: collectionIds },
                    chart: { shop_id: normalizedShop }
                },
                include: { chart: true }
            });
        }

        // Fetch global shop settings (display type, button text, etc.)
        const settings = await prisma.setting.findUnique({
            where: { shop_id: normalizedShop }
        });

        if (!assignment) {
            return json({ chart: null, settings });
        }

        const { chart } = assignment;

        // Prepend app URL to local image paths for storefront access
        if (chart?.image && !chart.image.startsWith("http")) {
            const appBaseUrl = process.env.SHOPIFY_APP_URL || "";
            chart.image = `${appBaseUrl}${chart.image}`;
        }

        return json({ chart, settings });
    } catch (error) {
        console.error("[SizeChart] App Proxy Critical Error:", error);
        return json(
            { chart: null, error: "Internal server error" },
            { status: 500 }
        );
    }
};

