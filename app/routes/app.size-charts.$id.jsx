import { useState, useCallback } from "react";
import { json, redirect, unstable_parseMultipartFormData, unstable_createFileUploadHandler, unstable_createMemoryUploadHandler, unstable_composeUploadHandlers } from "@remix-run/node";
import { useLoaderData, useSubmit, useNavigate, useActionData, useNavigation } from "@remix-run/react";
import {
    Page,
    Layout,
    Card,
    TextField,
    Button,
    FormLayout,
    Select,
    Text,
    BlockStack,
    InlineStack,
    Box,
    DropZone,
    Thumbnail,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request, params }) => {
    const { session } = await authenticate.admin(request);
    const { id } = params;

    if (id === "new") {
        return json({ sizeChart: null });
    }

    const sizeChart = await prisma.sizeChart.findUnique({
        where: { id: parseInt(id) },
        include: { assignments: true },
    });

    if (!sizeChart || sizeChart.shop_id !== session.shop) {
        throw new Response("Not Found", { status: 404 });
    }

    return json({ sizeChart });
};

export const action = async ({ request, params }) => {
    const { session } = await authenticate.admin(request);
    const { id } = params;

    const uploadHandler = unstable_composeUploadHandlers(
        unstable_createFileUploadHandler({
            directory: "./public/uploads",
            maxPartSize: 5 * 1024 * 1024,
            file: ({ filename }) => `${Date.now()}-${filename}`,
        }),
        unstable_createMemoryUploadHandler(),
    );

    const formData = await unstable_parseMultipartFormData(request, uploadHandler);

    const name = formData.get("name")?.toString();
    const description = formData.get("description")?.toString();
    const type = formData.get("type")?.toString();
    const data = formData.get("data")?.toString();
    const assignments = formData.get("assignments")?.toString();
    const imageFile = formData.get("image");

    let imagePath = formData.get("existing_image")?.toString();
    if (imageFile && typeof imageFile !== "string" && imageFile.name) {
        imagePath = `/uploads/${imageFile.name}`;
    }

    const chartData = {
        shop_id: session.shop,
        name: name || "Untitled Chart",
        description: description || null,
        type: type || "table",
        data: data || null,
        image: imagePath || null,
    };

    let chartId;
    if (id === "new") {
        const newChart = await prisma.sizeChart.create({
            data: chartData,
        });
        chartId = newChart.id;
    } else {
        chartId = parseInt(id);
        await prisma.sizeChart.update({
            where: { id: chartId },
            data: chartData,
        });
    }

    // Update assignments
    if (assignments) {
        const assignmentList = JSON.parse(assignments);
        await prisma.assignment.deleteMany({
            where: { chart_id: chartId },
        });

        if (assignmentList.length > 0) {
            await prisma.assignment.createMany({
                data: assignmentList.map((a) => ({
                    chart_id: chartId,
                    product_id: a.productId || null,
                    collection_id: a.collectionId || null,
                })),
            });
        }
    }

    if (id === "new") {
        return redirect(`/app/size-charts/${chartId}`);
    } else {
        return json({ success: true, imagePath });
    }
};

export default function SizeChartForm() {
    const { sizeChart } = useLoaderData();
    const actionData = useActionData();
    const navigation = useNavigation();
    const submit = useSubmit();
    const navigate = useNavigate();

    const [name, setName] = useState(sizeChart?.name || "");
    const [description, setDescription] = useState(sizeChart?.description || "");
    const [type, setType] = useState(sizeChart?.type || "table");
    const [data, setData] = useState(sizeChart?.data || JSON.stringify([["Size", "Chest", "Waist"], ["S", "36", "30"], ["M", "38", "32"]], null, 2));
    const [file, setFile] = useState(null);
    const [imageUrl, setImageUrl] = useState(sizeChart?.image || "");

    // Assignments state: array of { productId?: string, collectionId?: string, title: string }
    const [assignments, setAssignments] = useState(
        sizeChart?.assignments?.map(a => ({
            productId: a.product_id,
            collectionId: a.collection_id,
            title: a.product_id ? `Product ${a.product_id.split('/').pop()}` : `Collection ${a.collection_id.split('/').pop()}`
        })) || []
    );

    const isSaving = navigation.state === "submitting";

    const handleDropZoneDrop = useCallback(
        (_dropFiles, acceptedFiles, _rejectedFiles) =>
            setFile(acceptedFiles[0]),
        [],
    );

    const handleSave = () => {
        const assignmentsData = assignments.map(a => ({
            productId: a.productId,
            collectionId: a.collectionId
        }));

        const formData = new FormData();
        formData.append("name", name);
        formData.append("description", description);
        formData.append("type", type);
        formData.append("data", data);
        formData.append("assignments", JSON.stringify(assignmentsData));
        if (file) {
            formData.append("image", file);
        }
        formData.append("existing_image", imageUrl);

        submit(formData, { method: "post", encType: "multipart/form-data" });
    };

    const handleSelectResources = async (resourceType) => {
        const selected = await window.shopify.resourcePicker({
            type: resourceType, // "product" or "collection"
            multiple: true,
            action: "select",
            selectionIds: assignments
                .filter(a => (resourceType === "product" ? a.productId : a.collectionId))
                .map(a => ({ id: resourceType === "product" ? a.productId : a.collectionId })),
        });

        if (selected) {
            const otherAssignments = assignments.filter(a => (resourceType === "product" ? !a.productId : !a.collectionId));
            const newSelections = selected.map(res => ({
                productId: resourceType === "product" ? res.id : null,
                collectionId: resourceType === "collection" ? res.id : null,
                title: res.title
            }));

            setAssignments([...otherAssignments, ...newSelections]);
        }
    };

    const handleRemoveAssignment = (index) => {
        const newAssignments = [...assignments];
        newAssignments.splice(index, 1);
        setAssignments(newAssignments);
    };

    return (
        <Page
            backAction={{ content: "Size Charts", url: "/app/size-charts" }}
            title={sizeChart ? `Edit ${sizeChart.name}` : "New Size Chart"}
            primaryAction={{
                content: isSaving ? "Saving..." : "Save",
                onAction: handleSave,
                disabled: isSaving || !name,
            }}
        >
            <Layout>
                <Layout.Section>
                    <FormLayout>
                        <Card>
                            <BlockStack gap="400">
                                <TextField
                                    label="Name"
                                    value={name}
                                    onChange={setName}
                                    autoComplete="off"
                                    helpText="Enter a name for this size chart (e.g. T-Shirt Size Guide)"
                                />
                                <TextField
                                    label="Description"
                                    value={description}
                                    onChange={setDescription}
                                    multiline={3}
                                    autoComplete="off"
                                />
                            </BlockStack>
                        </Card>

                        <Card>
                            <BlockStack gap="400">
                                <Select
                                    label="Chart Type"
                                    options={[
                                        { label: "Table", value: "table" },
                                        { label: "Image", value: "image" },
                                    ]}
                                    value={type}
                                    onChange={setType}
                                />
                                {type === "table" ? (
                                    <TextField
                                        label="Table Data (JSON)"
                                        value={data}
                                        onChange={setData}
                                        multiline={10}
                                        autoComplete="off"
                                        helpText="Enter table data as a 2D JSON array [[col1, col2], [row1_1, row1_2]]"
                                    />
                                ) : (
                                    <BlockStack gap="200">
                                        <Text variant="bodyMd">Upload Image</Text>
                                        <DropZone onDrop={handleDropZoneDrop} variableHeight label="Select Image File">
                                            {file ? (
                                                <BlockStack align="center" padding="400">
                                                    <Thumbnail
                                                        size="large"
                                                        alt={file.name}
                                                        source={window.URL.createObjectURL(file)}
                                                    />
                                                    <Text variant="bodySm" as="p">{file.name}</Text>
                                                </BlockStack>
                                            ) : imageUrl ? (
                                                <BlockStack align="center" padding="400">
                                                    <Thumbnail
                                                        size="large"
                                                        alt="Existing Image"
                                                        source={imageUrl}
                                                    />
                                                    <Text variant="bodySm" as="p">Current Image</Text>
                                                </BlockStack>
                                            ) : (
                                                <DropZone.FileUpload actionHint="Accepts .jpg, .png, .gif" />
                                            )}
                                        </DropZone>
                                        {imageUrl && !file && (
                                            <Button variant="plain" tone="critical" onClick={() => setImageUrl("")}>Remove existing image</Button>
                                        )}
                                    </BlockStack>
                                )}
                            </BlockStack>
                        </Card>
                    </FormLayout>
                </Layout.Section>
                <Layout.Section variant="oneThird">
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">Product Assignment</Text>
                            {assignments.length > 0 ? (
                                <BlockStack gap="200">
                                    <Text variant="bodyMd" tone="subdued">
                                        Assigned to {assignments.length} product(s):
                                    </Text>
                                    <Box paddingBlockEnd="200">
                                        <BlockStack gap="100">
                                            {assignments.map((a, i) => (
                                                <InlineStack key={i} align="space-between">
                                                    <Text variant="bodySm" truncate>{a.title}</Text>
                                                    <Button variant="plain" tone="critical" onClick={() => handleRemoveAssignment(i)}>Remove</Button>
                                                </InlineStack>
                                            ))}
                                        </BlockStack>
                                    </Box>
                                </BlockStack>
                            ) : (
                                <Text variant="bodyMd" tone="subdued">
                                    No products assigned. This chart will not show on any product pages unless assigned.
                                </Text>
                            )}
                            <InlineStack gap="200">
                                <Button
                                    onClick={() => handleSelectResources("product")}
                                    disabled={!sizeChart}
                                >
                                    {assignments.some(a => a.productId) ? "Change Products" : "Assign to Products"}
                                </Button>
                                <Button
                                    onClick={() => handleSelectResources("collection")}
                                    disabled={!sizeChart}
                                >
                                    {assignments.some(a => a.collectionId) ? "Change Collections" : "Assign to Collections"}
                                </Button>
                            </InlineStack>
                            {!sizeChart && (
                                <Text variant="bodySm" tone="subdued">
                                    Save the size chart first to enable product assignments.
                                </Text>
                            )}
                        </BlockStack>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}
