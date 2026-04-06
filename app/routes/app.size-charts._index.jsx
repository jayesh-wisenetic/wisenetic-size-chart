import { json } from "@remix-run/node";
import { useLoaderData, Link, useNavigate } from "@remix-run/react";
import {
    Page,
    Layout,
    Card,
    ResourceList,
    ResourceItem,
    Text,
    Badge,
    EmptyState,
    Button,
    InlineStack,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }) => {
    const { session } = await authenticate.admin(request);
    const sizeCharts = await prisma.sizeChart.findMany({
        where: { shop_id: session.shop },
        orderBy: { createdAt: "desc" },
    });

    return json({ sizeCharts });
};

export default function SizeCharts() {
    const { sizeCharts } = useLoaderData();
    const navigate = useNavigate();

    const emptyStateMarkup = (
        <EmptyState
            heading="Create your first size chart"
            action={{
                content: "Create Size Chart",
                onAction: () => navigate("/app/size-charts/new"),
            }}
            image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
        >
            <p>Help your customers find the perfect fit by adding size guides to your products.</p>
        </EmptyState>
    );

    return (
        <Page
            title="Size Charts"
            primaryAction={{
                content: "Create Size Chart",
                onAction: () => navigate("/app/size-charts/new"),
            }}
        >
            <Layout>
                <Layout.Section>
                    <Card padding="0">
                        <ResourceList
                            resourceName={{ singular: "size chart", plural: "size charts" }}
                            items={sizeCharts}
                            renderItem={(item) => {
                                const { id, name, type, createdAt } = item;
                                const date = new Date(createdAt).toLocaleDateString();

                                return (
                                    <ResourceItem
                                        id={id}
                                        url={`/app/size-charts/${id}`}
                                        accessibilityLabel={`View details for ${name}`}
                                    >
                                        <InlineStack align="space-between" blockAlign="center">
                                            <div style={{ flex: 1 }}>
                                                <Text variant="bodyMd" fontWeight="bold" as="h3">
                                                    {name}
                                                </Text>
                                                <Text variant="bodySm" tone="subdued">
                                                    Created on {date}
                                                </Text>
                                            </div>
                                            <Badge tone={type === "table" ? "attention" : "info"}>
                                                {type.toUpperCase()}
                                            </Badge>
                                        </InlineStack>
                                    </ResourceItem>
                                );
                            }}
                            emptyState={emptyStateMarkup}
                        />
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}
