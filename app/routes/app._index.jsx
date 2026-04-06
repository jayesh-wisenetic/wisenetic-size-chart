import { useState } from "react";
import { json } from "@remix-run/node";
import { useLoaderData, useSubmit, useNavigation, useActionData, useNavigate } from "@remix-run/react";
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
  Button,
  InlineStack,
} from "@shopify/polaris";
import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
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

  const sizeChartsCount = await prisma.sizeChart.count({
    where: { shop_id: session.shop }
  });

  return json({ settings, sizeChartsCount });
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

export default function Index() {
  const { settings, sizeChartsCount } = useLoaderData();
  const actionData = useActionData();
  const navigation = useNavigation();
  const submit = useSubmit();
  const navigate = useNavigate();

  const [displayType, setDisplayType] = useState(settings.display_type);
  const [buttonText, setButtonText] = useState(settings.button_text);
  const [buttonPosition, setButtonPosition] = useState(settings.button_position);

  const shopify = useAppBridge();
  const isSaving = navigation.state === "submitting";

  // Deep link: opens the Shopify Theme Editor on the product template
  // with the size chart block pre-selected for adding
  const EXTENSION_UID = "49c821a6-1db1-c70c-77d3-bac91a5adb16cdfca503";
  /*const handleAddToTheme = () => {
    const shop = shopify.config.shop;
    const themeEditorUrl =
      `https://${shop}/admin/themes/current/editor` +
      `?context=apps&template=product&AppBlockId=${EXTENSION_UID}/size-chart`;
    window.open(themeEditorUrl, "_blank");
  };*/

  const handleAddToTheme = () => {
    const shop = shopify.config.shop;
    const url = new URL(`/admin/themes/current/editor`, `https://${shop}`);
    url.searchParams.set("context", "apps");
    url.searchParams.set("template", "product");
    url.searchParams.set(
        "addAppBlockId",
        `${EXTENSION_UID}/size-chart`
    );
    window.open(url.toString(), "_blank");
  };

  const handleSave = () => {
    submit({ display_type: displayType, button_text: buttonText, button_position: buttonPosition }, { method: "post" });
  };

  return (
    <Page>
      <TitleBar title="Wisenetic Size Chart">
        <button variant="primary" onClick={() => navigate("/app/size-charts")}>
          Manage Size Charts
        </button>
      </TitleBar>
      <Layout>
        {actionData?.success && (
          <Layout.Section>
            <Banner title="Settings saved" tone="success" />
          </Layout.Section>
        )}

        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text variant="headingLg" as="h2">Welcome to Size Chart App</Text>
              <Text variant="bodyMd" as="p">
                You have <strong>{sizeChartsCount}</strong> size chart(s) created.
              </Text>
              <InlineStack gap="300">
                <Button onClick={() => navigate("/app/size-charts")}>View All Charts</Button>
                <Button variant="primary" onClick={() => navigate("/app/size-charts/new")}>Create New Chart</Button>
              </InlineStack>
            </BlockStack>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <BlockStack gap="100">
                <Text variant="headingMd" as="h2">🧩 Add Size Chart to Your Theme</Text>
                <Text variant="bodyMd" tone="subdued" as="p">
                  Click the button below to open the Theme Editor and add the Size Chart block
                  to your product page template.
                </Text>
              </BlockStack>
              <InlineStack gap="300" align="start">
                <Button variant="primary" onClick={handleAddToTheme}>
                  Add Block to Theme
                </Button>
              </InlineStack>
              <Text variant="bodySm" tone="subdued" as="p">
                After clicking, select your product template in the Theme Editor and click&nbsp;
                <strong>"Add block"</strong> → <strong>"Size Chart Button"</strong>.
              </Text>
            </BlockStack>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <FormLayout>
              <BlockStack gap="400">
                <Text variant="headingMd" as="h2">Global Settings</Text>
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
                <InlineStack align="end">
                  <Button
                    loading={isSaving}
                    onClick={handleSave}
                    variant="primary"
                  >
                    Save All Settings
                  </Button>
                </InlineStack>
              </BlockStack>
            </FormLayout>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
