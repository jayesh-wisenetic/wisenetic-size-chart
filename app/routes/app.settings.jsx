import { useState } from "react";
import { json } from "@remix-run/node";
import { useLoaderData, useSubmit, useNavigation, useActionData } from "@remix-run/react";
import {
    Page,
    Layout,
    Card,
    TextField,
    Select,
    FormLayout,
    BlockStack,
    Text,
    Banner,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }) => {
    const { session } = await authenticate.admin(request);
    let settings = await prisma.setting.findUnique({
        where: { shop_id: session.shop },
    });

    if (!settings) {
        settings = await prisma.setting.create({
            data: { shop_id: session.shop },
        });
    }

    return json({ settings });
};

export const action = async ({ request }) => {
    const { session } = await authenticate.admin(request);
    const formData = await request.formData();

    const display_type = formData.get("display_type");
    const button_text = formData.get("button_text");
    const button_position = formData.get("button_position");

    await prisma.setting.update({
        where: { shop_id: session.shop },
        data: {
            display_type,
            button_text,
            button_position,
        },
    });

    return json({ success: true });
};

export default function Settings() {
    const { settings } = useLoaderData();
    const actionData = useActionData();
    const navigation = useNavigation();
    const submit = useSubmit();

    const [displayType, setDisplayType] = useState(settings.display_type);
    const [buttonText, setButtonText] = useState(settings.button_text);
    const [buttonPosition, setButtonPosition] = useState(settings.button_position);

    const isSaving = navigation.state === "submitting";

    const handleSave = () => {
        submit({ display_type: displayType, button_text: buttonText, button_position: buttonPosition }, { method: "post" });
    };

    return (
        <Page
            title="Settings"
            primaryAction={{
                content: isSaving ? "Saving..." : "Save Settings",
                onAction: handleSave,
                disabled: isSaving,
            }}
        >
            <Layout>
                {actionData?.success && (
                    <Layout.Section>
                        <Banner title="Settings saved" tone="success" />
                    </Layout.Section>
                )}
                <Layout.Section>
                    <Card>
                        <FormLayout>
                            <BlockStack gap="400">
                                <Text variant="headingMd" as="h2">Display Options</Text>
                                <Select
                                    label="Display Type"
                                    options={[
                                        { label: "Popup Modal", value: "popup" },
                                        { label: "Inline Section", value: "inline" },
                                        { label: "Tab View", value: "tab" },
                                    ]}
                                    value={displayType}
                                    onChange={setDisplayType}
                                />
                                <TextField
                                    label="Button Text"
                                    value={buttonText}
                                    onChange={setButtonText}
                                    autoComplete="off"
                                />
                                <Select
                                    label="Button Position"
                                    options={[
                                        { label: "Above Add to Cart", value: "above_cart" },
                                        { label: "Below Add to Cart", value: "below_cart" },
                                        { label: "Custom Position", value: "custom" },
                                    ]}
                                    value={buttonPosition}
                                    onChange={setButtonPosition}
                                />
                            </BlockStack>
                        </FormLayout>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}
