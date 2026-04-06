var _a;
import { jsx, jsxs } from "react/jsx-runtime";
import { PassThrough } from "stream";
import { renderToPipeableStream } from "react-dom/server";
import { RemixServer, Meta, Links, Outlet, ScrollRestoration, Scripts, useLoaderData, useActionData, Form, Link, useRouteError, useNavigate, useNavigation, useSubmit } from "@remix-run/react";
import { createReadableStreamFromReadable, json, redirect, unstable_composeUploadHandlers, unstable_createFileUploadHandler, unstable_createMemoryUploadHandler, unstable_parseMultipartFormData } from "@remix-run/node";
import { isbot } from "isbot";
import "@shopify/shopify-app-remix/adapters/node";
import { shopifyApp, AppDistribution, ApiVersion, LoginErrorType, boundary } from "@shopify/shopify-app-remix/server";
import { PrismaSessionStorage } from "@shopify/shopify-app-session-storage-prisma";
import { PrismaClient } from "@prisma/client";
import { useState, useCallback } from "react";
import { AppProvider, Page, Card, FormLayout, Text, TextField, Button, Layout, ResourceList, ResourceItem, InlineStack, Badge, EmptyState, BlockStack, Select, DropZone, Thumbnail, Box, Banner } from "@shopify/polaris";
import { AppProvider as AppProvider$1 } from "@shopify/shopify-app-remix/react";
import { NavMenu, useAppBridge, TitleBar } from "@shopify/app-bridge-react";
if (process.env.NODE_ENV !== "production") {
  if (!global.prismaGlobal) {
    global.prismaGlobal = new PrismaClient();
  }
}
const prisma = global.prismaGlobal ?? new PrismaClient();
const shopify = shopifyApp({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET || "",
  apiVersion: ApiVersion.January25,
  scopes: (_a = process.env.SCOPES) == null ? void 0 : _a.split(","),
  appUrl: process.env.SHOPIFY_APP_URL || "",
  authPathPrefix: "/auth",
  sessionStorage: new PrismaSessionStorage(prisma),
  distribution: AppDistribution.AppStore,
  future: {
    unstable_newEmbeddedAuthStrategy: true,
    expiringOfflineAccessTokens: true
  },
  ...process.env.SHOP_CUSTOM_DOMAIN ? { customShopDomains: [process.env.SHOP_CUSTOM_DOMAIN] } : {}
});
ApiVersion.January25;
const addDocumentResponseHeaders = shopify.addDocumentResponseHeaders;
const authenticate = shopify.authenticate;
shopify.unauthenticated;
const login = shopify.login;
shopify.registerWebhooks;
shopify.sessionStorage;
const streamTimeout = 5e3;
async function handleRequest(request, responseStatusCode, responseHeaders, remixContext) {
  addDocumentResponseHeaders(request, responseHeaders);
  const userAgent = request.headers.get("user-agent");
  const callbackName = isbot(userAgent ?? "") ? "onAllReady" : "onShellReady";
  return new Promise((resolve, reject) => {
    const { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(RemixServer, { context: remixContext, url: request.url }),
      {
        [callbackName]: () => {
          const body = new PassThrough();
          const stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html");
          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          );
          pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500;
          console.error(error);
        }
      }
    );
    setTimeout(abort, streamTimeout + 1e3);
  });
}
const entryServer = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: handleRequest,
  streamTimeout
}, Symbol.toStringTag, { value: "Module" }));
function App$2() {
  return /* @__PURE__ */ jsxs("html", { children: [
    /* @__PURE__ */ jsxs("head", { children: [
      /* @__PURE__ */ jsx("meta", { charSet: "utf-8" }),
      /* @__PURE__ */ jsx("meta", { name: "viewport", content: "width=device-width,initial-scale=1" }),
      /* @__PURE__ */ jsx("link", { rel: "preconnect", href: "https://cdn.shopify.com/" }),
      /* @__PURE__ */ jsx(
        "link",
        {
          rel: "stylesheet",
          href: "https://cdn.shopify.com/static/fonts/inter/v4/styles.css"
        }
      ),
      /* @__PURE__ */ jsx(Meta, {}),
      /* @__PURE__ */ jsx(Links, {})
    ] }),
    /* @__PURE__ */ jsxs("body", { children: [
      /* @__PURE__ */ jsx(Outlet, {}),
      /* @__PURE__ */ jsx(ScrollRestoration, {}),
      /* @__PURE__ */ jsx(Scripts, {})
    ] })
  ] });
}
const route0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: App$2
}, Symbol.toStringTag, { value: "Module" }));
const action$8 = async ({ request }) => {
  const { shop, topic } = await authenticate.webhook(request);
  console.log(`[GDPR] Received ${topic} webhook for ${shop}`);
  return new Response(null, { status: 200 });
};
const route1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$8
}, Symbol.toStringTag, { value: "Module" }));
const action$7 = async ({ request }) => {
  const { payload, session, topic, shop } = await authenticate.webhook(request);
  console.log(`Received ${topic} webhook for ${shop}`);
  const current = payload.current;
  if (session) {
    await prisma.session.update({
      where: {
        id: session.id
      },
      data: {
        scope: current.toString()
      }
    });
  }
  return new Response();
};
const route2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$7
}, Symbol.toStringTag, { value: "Module" }));
const action$6 = async ({ request }) => {
  const { shop, topic } = await authenticate.webhook(request);
  console.log(`[GDPR] Received ${topic} webhook for ${shop}`);
  return new Response(null, { status: 200 });
};
const route3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$6
}, Symbol.toStringTag, { value: "Module" }));
const action$5 = async ({ request }) => {
  const { shop, session, topic } = await authenticate.webhook(request);
  console.log(`Received ${topic} webhook for ${shop}`);
  if (session) {
    await prisma.session.deleteMany({ where: { shop } });
  }
  return new Response();
};
const route4 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$5
}, Symbol.toStringTag, { value: "Module" }));
const action$4 = async ({ request }) => {
  const { shop, topic } = await authenticate.webhook(request);
  console.log(`[GDPR] Received ${topic} webhook for ${shop}`);
  try {
    await prisma.sizeChart.deleteMany({ where: { shop } });
    await prisma.session.deleteMany({ where: { shop } });
    console.log(`[GDPR] Successfully deleted all data for shop: ${shop}`);
  } catch (error) {
    console.error(`[GDPR] Error deleting data for shop ${shop}:`, error);
    return new Response("Internal Server Error", { status: 500 });
  }
  return new Response(null, { status: 200 });
};
const route5 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$4
}, Symbol.toStringTag, { value: "Module" }));
function parseCollectionIds(param) {
  if (!param) return [];
  try {
    const decoded = decodeURIComponent(param);
    const jsonFormatted = decoded.replace(/'/g, '"');
    const parsed = JSON.parse(jsonFormatted);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch (error) {
    console.warn("[SizeChart] Falling back to manual collection ID parsing:", error.message);
    return param.split(",").map((id) => id.trim().replace(/['"\[\]]/g, "")).filter((id) => id.startsWith("gid://"));
  }
}
const loader$8 = async ({ request }) => {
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
    const normalizedShop = shop.includes(".") ? shop : `${shop}.myshopify.com`;
    const collectionIds = parseCollectionIds(rawCollectionIds);
    console.log(`[SizeChart] Proxy request for ${productId} on ${normalizedShop}`);
    let assignment = await prisma.assignment.findFirst({
      where: {
        product_id: productId,
        chart: { shop_id: normalizedShop }
      },
      include: { chart: true }
    });
    if (!assignment && collectionIds.length > 0) {
      assignment = await prisma.assignment.findFirst({
        where: {
          collection_id: { in: collectionIds },
          chart: { shop_id: normalizedShop }
        },
        include: { chart: true }
      });
    }
    const settings = await prisma.setting.findUnique({
      where: { shop_id: normalizedShop }
    });
    if (!assignment) {
      return json({ chart: null, settings });
    }
    const { chart } = assignment;
    if ((chart == null ? void 0 : chart.image) && !chart.image.startsWith("http")) {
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
const route6 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  loader: loader$8
}, Symbol.toStringTag, { value: "Module" }));
const Polaris = /* @__PURE__ */ JSON.parse('{"ActionMenu":{"Actions":{"moreActions":"More actions"},"RollupActions":{"rollupButton":"View actions"}},"ActionList":{"SearchField":{"clearButtonLabel":"Clear","search":"Search","placeholder":"Search actions"}},"Avatar":{"label":"Avatar","labelWithInitials":"Avatar with initials {initials}"},"Autocomplete":{"spinnerAccessibilityLabel":"Loading","ellipsis":"{content}…"},"Badge":{"PROGRESS_LABELS":{"incomplete":"Incomplete","partiallyComplete":"Partially complete","complete":"Complete"},"TONE_LABELS":{"info":"Info","success":"Success","warning":"Warning","critical":"Critical","attention":"Attention","new":"New","readOnly":"Read-only","enabled":"Enabled"},"progressAndTone":"{toneLabel} {progressLabel}"},"Banner":{"dismissButton":"Dismiss notification"},"Button":{"spinnerAccessibilityLabel":"Loading"},"Common":{"checkbox":"checkbox","undo":"Undo","cancel":"Cancel","clear":"Clear","close":"Close","submit":"Submit","more":"More"},"ContextualSaveBar":{"save":"Save","discard":"Discard"},"DataTable":{"sortAccessibilityLabel":"sort {direction} by","navAccessibilityLabel":"Scroll table {direction} one column","totalsRowHeading":"Totals","totalRowHeading":"Total"},"DatePicker":{"previousMonth":"Show previous month, {previousMonthName} {showPreviousYear}","nextMonth":"Show next month, {nextMonth} {nextYear}","today":"Today ","start":"Start of range","end":"End of range","months":{"january":"January","february":"February","march":"March","april":"April","may":"May","june":"June","july":"July","august":"August","september":"September","october":"October","november":"November","december":"December"},"days":{"monday":"Monday","tuesday":"Tuesday","wednesday":"Wednesday","thursday":"Thursday","friday":"Friday","saturday":"Saturday","sunday":"Sunday"},"daysAbbreviated":{"monday":"Mo","tuesday":"Tu","wednesday":"We","thursday":"Th","friday":"Fr","saturday":"Sa","sunday":"Su"}},"DiscardConfirmationModal":{"title":"Discard all unsaved changes","message":"If you discard changes, you’ll delete any edits you made since you last saved.","primaryAction":"Discard changes","secondaryAction":"Continue editing"},"DropZone":{"single":{"overlayTextFile":"Drop file to upload","overlayTextImage":"Drop image to upload","overlayTextVideo":"Drop video to upload","actionTitleFile":"Add file","actionTitleImage":"Add image","actionTitleVideo":"Add video","actionHintFile":"or drop file to upload","actionHintImage":"or drop image to upload","actionHintVideo":"or drop video to upload","labelFile":"Upload file","labelImage":"Upload image","labelVideo":"Upload video"},"allowMultiple":{"overlayTextFile":"Drop files to upload","overlayTextImage":"Drop images to upload","overlayTextVideo":"Drop videos to upload","actionTitleFile":"Add files","actionTitleImage":"Add images","actionTitleVideo":"Add videos","actionHintFile":"or drop files to upload","actionHintImage":"or drop images to upload","actionHintVideo":"or drop videos to upload","labelFile":"Upload files","labelImage":"Upload images","labelVideo":"Upload videos"},"errorOverlayTextFile":"File type is not valid","errorOverlayTextImage":"Image type is not valid","errorOverlayTextVideo":"Video type is not valid"},"EmptySearchResult":{"altText":"Empty search results"},"Frame":{"skipToContent":"Skip to content","navigationLabel":"Navigation","Navigation":{"closeMobileNavigationLabel":"Close navigation"}},"FullscreenBar":{"back":"Back","accessibilityLabel":"Exit fullscreen mode"},"Filters":{"moreFilters":"More filters","moreFiltersWithCount":"More filters ({count})","filter":"Filter {resourceName}","noFiltersApplied":"No filters applied","cancel":"Cancel","done":"Done","clearAllFilters":"Clear all filters","clear":"Clear","clearLabel":"Clear {filterName}","addFilter":"Add filter","clearFilters":"Clear all","searchInView":"in:{viewName}"},"FilterPill":{"clear":"Clear","unsavedChanges":"Unsaved changes - {label}"},"IndexFilters":{"searchFilterTooltip":"Search and filter","searchFilterTooltipWithShortcut":"Search and filter (F)","searchFilterAccessibilityLabel":"Search and filter results","sort":"Sort your results","addView":"Add a new view","newView":"Custom search","SortButton":{"ariaLabel":"Sort the results","tooltip":"Sort","title":"Sort by","sorting":{"asc":"Ascending","desc":"Descending","az":"A-Z","za":"Z-A"}},"EditColumnsButton":{"tooltip":"Edit columns","accessibilityLabel":"Customize table column order and visibility"},"UpdateButtons":{"cancel":"Cancel","update":"Update","save":"Save","saveAs":"Save as","modal":{"title":"Save view as","label":"Name","sameName":"A view with this name already exists. Please choose a different name.","save":"Save","cancel":"Cancel"}}},"IndexProvider":{"defaultItemSingular":"Item","defaultItemPlural":"Items","allItemsSelected":"All {itemsLength}+ {resourceNamePlural} are selected","selected":"{selectedItemsCount} selected","a11yCheckboxDeselectAllSingle":"Deselect {resourceNameSingular}","a11yCheckboxSelectAllSingle":"Select {resourceNameSingular}","a11yCheckboxDeselectAllMultiple":"Deselect all {itemsLength} {resourceNamePlural}","a11yCheckboxSelectAllMultiple":"Select all {itemsLength} {resourceNamePlural}"},"IndexTable":{"emptySearchTitle":"No {resourceNamePlural} found","emptySearchDescription":"Try changing the filters or search term","onboardingBadgeText":"New","resourceLoadingAccessibilityLabel":"Loading {resourceNamePlural}…","selectAllLabel":"Select all {resourceNamePlural}","selected":"{selectedItemsCount} selected","undo":"Undo","selectAllItems":"Select all {itemsLength}+ {resourceNamePlural}","selectItem":"Select {resourceName}","selectButtonText":"Select","sortAccessibilityLabel":"sort {direction} by"},"Loading":{"label":"Page loading bar"},"Modal":{"iFrameTitle":"body markup","modalWarning":"These required properties are missing from Modal: {missingProps}"},"Page":{"Header":{"rollupActionsLabel":"View actions for {title}","pageReadyAccessibilityLabel":"{title}. This page is ready"}},"Pagination":{"previous":"Previous","next":"Next","pagination":"Pagination"},"ProgressBar":{"negativeWarningMessage":"Values passed to the progress prop shouldn’t be negative. Resetting {progress} to 0.","exceedWarningMessage":"Values passed to the progress prop shouldn’t exceed 100. Setting {progress} to 100."},"ResourceList":{"sortingLabel":"Sort by","defaultItemSingular":"item","defaultItemPlural":"items","showing":"Showing {itemsCount} {resource}","showingTotalCount":"Showing {itemsCount} of {totalItemsCount} {resource}","loading":"Loading {resource}","selected":"{selectedItemsCount} selected","allItemsSelected":"All {itemsLength}+ {resourceNamePlural} in your store are selected","allFilteredItemsSelected":"All {itemsLength}+ {resourceNamePlural} in this filter are selected","selectAllItems":"Select all {itemsLength}+ {resourceNamePlural} in your store","selectAllFilteredItems":"Select all {itemsLength}+ {resourceNamePlural} in this filter","emptySearchResultTitle":"No {resourceNamePlural} found","emptySearchResultDescription":"Try changing the filters or search term","selectButtonText":"Select","a11yCheckboxDeselectAllSingle":"Deselect {resourceNameSingular}","a11yCheckboxSelectAllSingle":"Select {resourceNameSingular}","a11yCheckboxDeselectAllMultiple":"Deselect all {itemsLength} {resourceNamePlural}","a11yCheckboxSelectAllMultiple":"Select all {itemsLength} {resourceNamePlural}","Item":{"actionsDropdownLabel":"Actions for {accessibilityLabel}","actionsDropdown":"Actions dropdown","viewItem":"View details for {itemName}"},"BulkActions":{"actionsActivatorLabel":"Actions","moreActionsActivatorLabel":"More actions"}},"SkeletonPage":{"loadingLabel":"Page loading"},"Tabs":{"newViewAccessibilityLabel":"Create new view","newViewTooltip":"Create view","toggleTabsLabel":"More views","Tab":{"rename":"Rename view","duplicate":"Duplicate view","edit":"Edit view","editColumns":"Edit columns","delete":"Delete view","copy":"Copy of {name}","deleteModal":{"title":"Delete view?","description":"This can’t be undone. {viewName} view will no longer be available in your admin.","cancel":"Cancel","delete":"Delete view"}},"RenameModal":{"title":"Rename view","label":"Name","cancel":"Cancel","create":"Save","errors":{"sameName":"A view with this name already exists. Please choose a different name."}},"DuplicateModal":{"title":"Duplicate view","label":"Name","cancel":"Cancel","create":"Create view","errors":{"sameName":"A view with this name already exists. Please choose a different name."}},"CreateViewModal":{"title":"Create new view","label":"Name","cancel":"Cancel","create":"Create view","errors":{"sameName":"A view with this name already exists. Please choose a different name."}}},"Tag":{"ariaLabel":"Remove {children}"},"TextField":{"characterCount":"{count} characters","characterCountWithMaxLength":"{count} of {limit} characters used"},"TooltipOverlay":{"accessibilityLabel":"Tooltip: {label}"},"TopBar":{"toggleMenuLabel":"Toggle menu","SearchField":{"clearButtonLabel":"Clear","search":"Search"}},"MediaCard":{"dismissButton":"Dismiss","popoverButton":"Actions"},"VideoThumbnail":{"playButtonA11yLabel":{"default":"Play video","defaultWithDuration":"Play video of length {duration}","duration":{"hours":{"other":{"only":"{hourCount} hours","andMinutes":"{hourCount} hours and {minuteCount} minutes","andMinute":"{hourCount} hours and {minuteCount} minute","minutesAndSeconds":"{hourCount} hours, {minuteCount} minutes, and {secondCount} seconds","minutesAndSecond":"{hourCount} hours, {minuteCount} minutes, and {secondCount} second","minuteAndSeconds":"{hourCount} hours, {minuteCount} minute, and {secondCount} seconds","minuteAndSecond":"{hourCount} hours, {minuteCount} minute, and {secondCount} second","andSeconds":"{hourCount} hours and {secondCount} seconds","andSecond":"{hourCount} hours and {secondCount} second"},"one":{"only":"{hourCount} hour","andMinutes":"{hourCount} hour and {minuteCount} minutes","andMinute":"{hourCount} hour and {minuteCount} minute","minutesAndSeconds":"{hourCount} hour, {minuteCount} minutes, and {secondCount} seconds","minutesAndSecond":"{hourCount} hour, {minuteCount} minutes, and {secondCount} second","minuteAndSeconds":"{hourCount} hour, {minuteCount} minute, and {secondCount} seconds","minuteAndSecond":"{hourCount} hour, {minuteCount} minute, and {secondCount} second","andSeconds":"{hourCount} hour and {secondCount} seconds","andSecond":"{hourCount} hour and {secondCount} second"}},"minutes":{"other":{"only":"{minuteCount} minutes","andSeconds":"{minuteCount} minutes and {secondCount} seconds","andSecond":"{minuteCount} minutes and {secondCount} second"},"one":{"only":"{minuteCount} minute","andSeconds":"{minuteCount} minute and {secondCount} seconds","andSecond":"{minuteCount} minute and {secondCount} second"}},"seconds":{"other":"{secondCount} seconds","one":"{secondCount} second"}}}}}');
const polarisTranslations = {
  Polaris
};
const polarisStyles = "/assets/styles-CV7GIAUv.css";
function loginErrorMessage(loginErrors) {
  if ((loginErrors == null ? void 0 : loginErrors.shop) === LoginErrorType.MissingShop) {
    return { shop: "Please enter your shop domain to log in" };
  } else if ((loginErrors == null ? void 0 : loginErrors.shop) === LoginErrorType.InvalidShop) {
    return { shop: "Please enter a valid shop domain to log in" };
  }
  return {};
}
const links$1 = () => [{ rel: "stylesheet", href: polarisStyles }];
const loader$7 = async ({ request }) => {
  const errors = loginErrorMessage(await login(request));
  return { errors, polarisTranslations };
};
const action$3 = async ({ request }) => {
  const errors = loginErrorMessage(await login(request));
  return {
    errors
  };
};
function Auth() {
  const loaderData = useLoaderData();
  const actionData = useActionData();
  const [shop, setShop] = useState("");
  const { errors } = actionData || loaderData;
  return /* @__PURE__ */ jsx(AppProvider, { i18n: loaderData.polarisTranslations, children: /* @__PURE__ */ jsx(Page, { children: /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsx(Form, { method: "post", children: /* @__PURE__ */ jsxs(FormLayout, { children: [
    /* @__PURE__ */ jsx(Text, { variant: "headingMd", as: "h2", children: "Log in" }),
    /* @__PURE__ */ jsx(
      TextField,
      {
        type: "text",
        name: "shop",
        label: "Shop domain",
        helpText: "example.myshopify.com",
        value: shop,
        onChange: setShop,
        autoComplete: "on",
        error: errors.shop
      }
    ),
    /* @__PURE__ */ jsx(Button, { submit: true, children: "Log in" })
  ] }) }) }) }) });
}
const route7 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$3,
  default: Auth,
  links: links$1,
  loader: loader$7
}, Symbol.toStringTag, { value: "Module" }));
const index = "_index_12o3y_1";
const heading = "_heading_12o3y_11";
const text = "_text_12o3y_12";
const content = "_content_12o3y_22";
const form = "_form_12o3y_27";
const label = "_label_12o3y_35";
const input = "_input_12o3y_43";
const button = "_button_12o3y_47";
const list = "_list_12o3y_51";
const styles = {
  index,
  heading,
  text,
  content,
  form,
  label,
  input,
  button,
  list
};
const loader$6 = async ({ request }) => {
  const url = new URL(request.url);
  if (url.searchParams.get("shop")) {
    throw redirect(`/app?${url.searchParams.toString()}`);
  }
  return { showForm: Boolean(login) };
};
function App$1() {
  const { showForm } = useLoaderData();
  return /* @__PURE__ */ jsx("div", { className: styles.index, children: /* @__PURE__ */ jsxs("div", { className: styles.content, children: [
    /* @__PURE__ */ jsx("h1", { className: styles.heading, children: "A short heading about [your app]" }),
    /* @__PURE__ */ jsx("p", { className: styles.text, children: "A tagline about [your app] that describes your value proposition." }),
    showForm && /* @__PURE__ */ jsxs(Form, { className: styles.form, method: "post", action: "/auth/login", children: [
      /* @__PURE__ */ jsxs("label", { className: styles.label, children: [
        /* @__PURE__ */ jsx("span", { children: "Shop domain" }),
        /* @__PURE__ */ jsx("input", { className: styles.input, type: "text", name: "shop" }),
        /* @__PURE__ */ jsx("span", { children: "e.g: my-shop-domain.myshopify.com" })
      ] }),
      /* @__PURE__ */ jsx("button", { className: styles.button, type: "submit", children: "Log in" })
    ] }),
    /* @__PURE__ */ jsxs("ul", { className: styles.list, children: [
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "Product feature" }),
        ". Some detail about your feature and its benefit to your customer."
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "Product feature" }),
        ". Some detail about your feature and its benefit to your customer."
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "Product feature" }),
        ". Some detail about your feature and its benefit to your customer."
      ] })
    ] })
  ] }) });
}
const route8 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: App$1,
  loader: loader$6
}, Symbol.toStringTag, { value: "Module" }));
const loader$5 = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};
const route9 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  loader: loader$5
}, Symbol.toStringTag, { value: "Module" }));
const links = () => [{ rel: "stylesheet", href: polarisStyles }];
const loader$4 = async ({ request }) => {
  await authenticate.admin(request);
  return { apiKey: process.env.SHOPIFY_API_KEY || "" };
};
function App() {
  const { apiKey } = useLoaderData();
  return /* @__PURE__ */ jsxs(AppProvider$1, { isEmbeddedApp: true, apiKey, children: [
    /* @__PURE__ */ jsxs(NavMenu, { children: [
      /* @__PURE__ */ jsx(Link, { to: "/app", rel: "home", children: "Home" }),
      /* @__PURE__ */ jsx(Link, { to: "/app/size-charts", children: "Size Charts" }),
      /* @__PURE__ */ jsx(Link, { to: "/app/settings", children: "Settings" })
    ] }),
    /* @__PURE__ */ jsx(Outlet, {})
  ] });
}
function ErrorBoundary() {
  return boundary.error(useRouteError());
}
const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
const route10 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ErrorBoundary,
  default: App,
  headers,
  links,
  loader: loader$4
}, Symbol.toStringTag, { value: "Module" }));
const loader$3 = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const sizeCharts = await prisma.sizeChart.findMany({
    where: { shop_id: session.shop },
    orderBy: { createdAt: "desc" }
  });
  return json({ sizeCharts });
};
function SizeCharts() {
  const { sizeCharts } = useLoaderData();
  const navigate = useNavigate();
  const emptyStateMarkup = /* @__PURE__ */ jsx(
    EmptyState,
    {
      heading: "Create your first size chart",
      action: {
        content: "Create Size Chart",
        onAction: () => navigate("/app/size-charts/new")
      },
      image: "https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png",
      children: /* @__PURE__ */ jsx("p", { children: "Help your customers find the perfect fit by adding size guides to your products." })
    }
  );
  return /* @__PURE__ */ jsx(
    Page,
    {
      title: "Size Charts",
      primaryAction: {
        content: "Create Size Chart",
        onAction: () => navigate("/app/size-charts/new")
      },
      children: /* @__PURE__ */ jsx(Layout, { children: /* @__PURE__ */ jsx(Layout.Section, { children: /* @__PURE__ */ jsx(Card, { padding: "0", children: /* @__PURE__ */ jsx(
        ResourceList,
        {
          resourceName: { singular: "size chart", plural: "size charts" },
          items: sizeCharts,
          renderItem: (item) => {
            const { id, name, type, createdAt } = item;
            const date = new Date(createdAt).toLocaleDateString();
            return /* @__PURE__ */ jsx(
              ResourceItem,
              {
                id,
                url: `/app/size-charts/${id}`,
                accessibilityLabel: `View details for ${name}`,
                children: /* @__PURE__ */ jsxs(InlineStack, { align: "space-between", blockAlign: "center", children: [
                  /* @__PURE__ */ jsxs("div", { style: { flex: 1 }, children: [
                    /* @__PURE__ */ jsx(Text, { variant: "bodyMd", fontWeight: "bold", as: "h3", children: name }),
                    /* @__PURE__ */ jsxs(Text, { variant: "bodySm", tone: "subdued", children: [
                      "Created on ",
                      date
                    ] })
                  ] }),
                  /* @__PURE__ */ jsx(Badge, { tone: type === "table" ? "attention" : "info", children: type.toUpperCase() })
                ] })
              }
            );
          },
          emptyState: emptyStateMarkup
        }
      ) }) }) })
    }
  );
}
const route11 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: SizeCharts,
  loader: loader$3
}, Symbol.toStringTag, { value: "Module" }));
const loader$2 = async ({ request, params }) => {
  const { session } = await authenticate.admin(request);
  const { id } = params;
  if (id === "new") {
    return json({ sizeChart: null });
  }
  const sizeChart = await prisma.sizeChart.findUnique({
    where: { id: parseInt(id) },
    include: { assignments: true }
  });
  if (!sizeChart || sizeChart.shop_id !== session.shop) {
    throw new Response("Not Found", { status: 404 });
  }
  return json({ sizeChart });
};
const action$2 = async ({ request, params }) => {
  var _a2, _b, _c, _d, _e, _f;
  const { session } = await authenticate.admin(request);
  const { id } = params;
  const uploadHandler = unstable_composeUploadHandlers(
    unstable_createFileUploadHandler({
      directory: "./public/uploads",
      maxPartSize: 5 * 1024 * 1024,
      file: ({ filename }) => `${Date.now()}-${filename}`
    }),
    unstable_createMemoryUploadHandler()
  );
  const formData = await unstable_parseMultipartFormData(request, uploadHandler);
  const name = (_a2 = formData.get("name")) == null ? void 0 : _a2.toString();
  const description = (_b = formData.get("description")) == null ? void 0 : _b.toString();
  const type = (_c = formData.get("type")) == null ? void 0 : _c.toString();
  const data = (_d = formData.get("data")) == null ? void 0 : _d.toString();
  const assignments = (_e = formData.get("assignments")) == null ? void 0 : _e.toString();
  const imageFile = formData.get("image");
  let imagePath = (_f = formData.get("existing_image")) == null ? void 0 : _f.toString();
  if (imageFile && typeof imageFile !== "string" && imageFile.name) {
    imagePath = `/uploads/${imageFile.name}`;
  }
  const chartData = {
    shop_id: session.shop,
    name: name || "Untitled Chart",
    description: description || null,
    type: type || "table",
    data: data || null,
    image: imagePath || null
  };
  let chartId;
  if (id === "new") {
    const newChart = await prisma.sizeChart.create({
      data: chartData
    });
    chartId = newChart.id;
  } else {
    chartId = parseInt(id);
    await prisma.sizeChart.update({
      where: { id: chartId },
      data: chartData
    });
  }
  if (assignments) {
    const assignmentList = JSON.parse(assignments);
    await prisma.assignment.deleteMany({
      where: { chart_id: chartId }
    });
    if (assignmentList.length > 0) {
      await prisma.assignment.createMany({
        data: assignmentList.map((a) => ({
          chart_id: chartId,
          product_id: a.productId || null,
          collection_id: a.collectionId || null
        }))
      });
    }
  }
  if (id === "new") {
    return redirect(`/app/size-charts/${chartId}`);
  } else {
    return json({ success: true, imagePath });
  }
};
function SizeChartForm() {
  var _a2;
  const { sizeChart } = useLoaderData();
  useActionData();
  const navigation = useNavigation();
  const submit = useSubmit();
  useNavigate();
  const [name, setName] = useState((sizeChart == null ? void 0 : sizeChart.name) || "");
  const [description, setDescription] = useState((sizeChart == null ? void 0 : sizeChart.description) || "");
  const [type, setType] = useState((sizeChart == null ? void 0 : sizeChart.type) || "table");
  const [data, setData] = useState((sizeChart == null ? void 0 : sizeChart.data) || JSON.stringify([["Size", "Chest", "Waist"], ["S", "36", "30"], ["M", "38", "32"]], null, 2));
  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState((sizeChart == null ? void 0 : sizeChart.image) || "");
  const [assignments, setAssignments] = useState(
    ((_a2 = sizeChart == null ? void 0 : sizeChart.assignments) == null ? void 0 : _a2.map((a) => ({
      productId: a.product_id,
      collectionId: a.collection_id,
      title: a.product_id ? `Product ${a.product_id.split("/").pop()}` : `Collection ${a.collection_id.split("/").pop()}`
    }))) || []
  );
  const isSaving = navigation.state === "submitting";
  const handleDropZoneDrop = useCallback(
    (_dropFiles, acceptedFiles, _rejectedFiles) => setFile(acceptedFiles[0]),
    []
  );
  const handleSave = () => {
    const assignmentsData = assignments.map((a) => ({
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
      type: resourceType,
      // "product" or "collection"
      multiple: true,
      action: "select",
      selectionIds: assignments.filter((a) => resourceType === "product" ? a.productId : a.collectionId).map((a) => ({ id: resourceType === "product" ? a.productId : a.collectionId }))
    });
    if (selected) {
      const otherAssignments = assignments.filter((a) => resourceType === "product" ? !a.productId : !a.collectionId);
      const newSelections = selected.map((res) => ({
        productId: resourceType === "product" ? res.id : null,
        collectionId: resourceType === "collection" ? res.id : null,
        title: res.title
      }));
      setAssignments([...otherAssignments, ...newSelections]);
    }
  };
  const handleRemoveAssignment = (index2) => {
    const newAssignments = [...assignments];
    newAssignments.splice(index2, 1);
    setAssignments(newAssignments);
  };
  return /* @__PURE__ */ jsx(
    Page,
    {
      backAction: { content: "Size Charts", url: "/app/size-charts" },
      title: sizeChart ? `Edit ${sizeChart.name}` : "New Size Chart",
      primaryAction: {
        content: isSaving ? "Saving..." : "Save",
        onAction: handleSave,
        disabled: isSaving || !name
      },
      children: /* @__PURE__ */ jsxs(Layout, { children: [
        /* @__PURE__ */ jsx(Layout.Section, { children: /* @__PURE__ */ jsxs(FormLayout, { children: [
          /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(BlockStack, { gap: "400", children: [
            /* @__PURE__ */ jsx(
              TextField,
              {
                label: "Name",
                value: name,
                onChange: setName,
                autoComplete: "off",
                helpText: "Enter a name for this size chart (e.g. T-Shirt Size Guide)"
              }
            ),
            /* @__PURE__ */ jsx(
              TextField,
              {
                label: "Description",
                value: description,
                onChange: setDescription,
                multiline: 3,
                autoComplete: "off"
              }
            )
          ] }) }),
          /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(BlockStack, { gap: "400", children: [
            /* @__PURE__ */ jsx(
              Select,
              {
                label: "Chart Type",
                options: [
                  { label: "Table", value: "table" },
                  { label: "Image", value: "image" }
                ],
                value: type,
                onChange: setType
              }
            ),
            type === "table" ? /* @__PURE__ */ jsx(
              TextField,
              {
                label: "Table Data (JSON)",
                value: data,
                onChange: setData,
                multiline: 10,
                autoComplete: "off",
                helpText: "Enter table data as a 2D JSON array [[col1, col2], [row1_1, row1_2]]"
              }
            ) : /* @__PURE__ */ jsxs(BlockStack, { gap: "200", children: [
              /* @__PURE__ */ jsx(Text, { variant: "bodyMd", children: "Upload Image" }),
              /* @__PURE__ */ jsx(DropZone, { onDrop: handleDropZoneDrop, variableHeight: true, label: "Select Image File", children: file ? /* @__PURE__ */ jsxs(BlockStack, { align: "center", padding: "400", children: [
                /* @__PURE__ */ jsx(
                  Thumbnail,
                  {
                    size: "large",
                    alt: file.name,
                    source: window.URL.createObjectURL(file)
                  }
                ),
                /* @__PURE__ */ jsx(Text, { variant: "bodySm", as: "p", children: file.name })
              ] }) : imageUrl ? /* @__PURE__ */ jsxs(BlockStack, { align: "center", padding: "400", children: [
                /* @__PURE__ */ jsx(
                  Thumbnail,
                  {
                    size: "large",
                    alt: "Existing Image",
                    source: imageUrl
                  }
                ),
                /* @__PURE__ */ jsx(Text, { variant: "bodySm", as: "p", children: "Current Image" })
              ] }) : /* @__PURE__ */ jsx(DropZone.FileUpload, { actionHint: "Accepts .jpg, .png, .gif" }) }),
              imageUrl && !file && /* @__PURE__ */ jsx(Button, { variant: "plain", tone: "critical", onClick: () => setImageUrl(""), children: "Remove existing image" })
            ] })
          ] }) })
        ] }) }),
        /* @__PURE__ */ jsx(Layout.Section, { variant: "oneThird", children: /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(BlockStack, { gap: "400", children: [
          /* @__PURE__ */ jsx(Text, { variant: "headingMd", as: "h2", children: "Product Assignment" }),
          assignments.length > 0 ? /* @__PURE__ */ jsxs(BlockStack, { gap: "200", children: [
            /* @__PURE__ */ jsxs(Text, { variant: "bodyMd", tone: "subdued", children: [
              "Assigned to ",
              assignments.length,
              " product(s):"
            ] }),
            /* @__PURE__ */ jsx(Box, { paddingBlockEnd: "200", children: /* @__PURE__ */ jsx(BlockStack, { gap: "100", children: assignments.map((a, i) => /* @__PURE__ */ jsxs(InlineStack, { align: "space-between", children: [
              /* @__PURE__ */ jsx(Text, { variant: "bodySm", truncate: true, children: a.title }),
              /* @__PURE__ */ jsx(Button, { variant: "plain", tone: "critical", onClick: () => handleRemoveAssignment(i), children: "Remove" })
            ] }, i)) }) })
          ] }) : /* @__PURE__ */ jsx(Text, { variant: "bodyMd", tone: "subdued", children: "No products assigned. This chart will not show on any product pages unless assigned." }),
          /* @__PURE__ */ jsxs(InlineStack, { gap: "200", children: [
            /* @__PURE__ */ jsx(
              Button,
              {
                onClick: () => handleSelectResources("product"),
                disabled: !sizeChart,
                children: assignments.some((a) => a.productId) ? "Change Products" : "Assign to Products"
              }
            ),
            /* @__PURE__ */ jsx(
              Button,
              {
                onClick: () => handleSelectResources("collection"),
                disabled: !sizeChart,
                children: assignments.some((a) => a.collectionId) ? "Change Collections" : "Assign to Collections"
              }
            )
          ] }),
          !sizeChart && /* @__PURE__ */ jsx(Text, { variant: "bodySm", tone: "subdued", children: "Save the size chart first to enable product assignments." })
        ] }) }) })
      ] })
    }
  );
}
const route12 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$2,
  default: SizeChartForm,
  loader: loader$2
}, Symbol.toStringTag, { value: "Module" }));
const loader$1 = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  let settings = await prisma.setting.findUnique({
    where: { shop_id: session.shop }
  });
  if (!settings) {
    settings = await prisma.setting.create({
      data: { shop_id: session.shop }
    });
  }
  return json({ settings });
};
const action$1 = async ({ request }) => {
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
      button_position
    }
  });
  return json({ success: true });
};
function Settings() {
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
  return /* @__PURE__ */ jsx(
    Page,
    {
      title: "Settings",
      primaryAction: {
        content: isSaving ? "Saving..." : "Save Settings",
        onAction: handleSave,
        disabled: isSaving
      },
      children: /* @__PURE__ */ jsxs(Layout, { children: [
        (actionData == null ? void 0 : actionData.success) && /* @__PURE__ */ jsx(Layout.Section, { children: /* @__PURE__ */ jsx(Banner, { title: "Settings saved", tone: "success" }) }),
        /* @__PURE__ */ jsx(Layout.Section, { children: /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsx(FormLayout, { children: /* @__PURE__ */ jsxs(BlockStack, { gap: "400", children: [
          /* @__PURE__ */ jsx(Text, { variant: "headingMd", as: "h2", children: "Display Options" }),
          /* @__PURE__ */ jsx(
            Select,
            {
              label: "Display Type",
              options: [
                { label: "Popup Modal", value: "popup" },
                { label: "Inline Section", value: "inline" },
                { label: "Tab View", value: "tab" }
              ],
              value: displayType,
              onChange: setDisplayType
            }
          ),
          /* @__PURE__ */ jsx(
            TextField,
            {
              label: "Button Text",
              value: buttonText,
              onChange: setButtonText,
              autoComplete: "off"
            }
          ),
          /* @__PURE__ */ jsx(
            Select,
            {
              label: "Button Position",
              options: [
                { label: "Above Add to Cart", value: "above_cart" },
                { label: "Below Add to Cart", value: "below_cart" },
                { label: "Custom Position", value: "custom" }
              ],
              value: buttonPosition,
              onChange: setButtonPosition
            }
          )
        ] }) }) }) })
      ] })
    }
  );
}
const route13 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$1,
  default: Settings,
  loader: loader$1
}, Symbol.toStringTag, { value: "Module" }));
const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  let settings = await prisma.setting.findUnique({
    where: { shop_id: session.shop }
  });
  if (!settings) {
    settings = await prisma.setting.create({
      data: { shop_id: session.shop }
    });
  }
  const sizeChartsCount = await prisma.sizeChart.count({
    where: { shop_id: session.shop }
  });
  return json({ settings, sizeChartsCount });
};
const action = async ({ request }) => {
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
      button_position
    }
  });
  return json({ success: true });
};
function Index() {
  const { settings, sizeChartsCount } = useLoaderData();
  const actionData = useActionData();
  const navigation = useNavigation();
  const submit = useSubmit();
  const navigate = useNavigate();
  const [displayType, setDisplayType] = useState(settings.display_type);
  const [buttonText, setButtonText] = useState(settings.button_text);
  const [buttonPosition, setButtonPosition] = useState(settings.button_position);
  const shopify2 = useAppBridge();
  const isSaving = navigation.state === "submitting";
  const EXTENSION_UID = "49c821a6-1db1-c70c-77d3-bac91a5adb16cdfca503";
  const handleAddToTheme = () => {
    const shop = shopify2.config.shop;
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
  return /* @__PURE__ */ jsxs(Page, { children: [
    /* @__PURE__ */ jsx(TitleBar, { title: "Wisenetic Size Chart", children: /* @__PURE__ */ jsx("button", { variant: "primary", onClick: () => navigate("/app/size-charts"), children: "Manage Size Charts" }) }),
    /* @__PURE__ */ jsxs(Layout, { children: [
      (actionData == null ? void 0 : actionData.success) && /* @__PURE__ */ jsx(Layout.Section, { children: /* @__PURE__ */ jsx(Banner, { title: "Settings saved", tone: "success" }) }),
      /* @__PURE__ */ jsx(Layout.Section, { children: /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(BlockStack, { gap: "400", children: [
        /* @__PURE__ */ jsx(Text, { variant: "headingLg", as: "h2", children: "Welcome to Size Chart App" }),
        /* @__PURE__ */ jsxs(Text, { variant: "bodyMd", as: "p", children: [
          "You have ",
          /* @__PURE__ */ jsx("strong", { children: sizeChartsCount }),
          " size chart(s) created."
        ] }),
        /* @__PURE__ */ jsxs(InlineStack, { gap: "300", children: [
          /* @__PURE__ */ jsx(Button, { onClick: () => navigate("/app/size-charts"), children: "View All Charts" }),
          /* @__PURE__ */ jsx(Button, { variant: "primary", onClick: () => navigate("/app/size-charts/new"), children: "Create New Chart" })
        ] })
      ] }) }) }),
      /* @__PURE__ */ jsx(Layout.Section, { children: /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(BlockStack, { gap: "400", children: [
        /* @__PURE__ */ jsxs(BlockStack, { gap: "100", children: [
          /* @__PURE__ */ jsx(Text, { variant: "headingMd", as: "h2", children: "🧩 Add Size Chart to Your Theme" }),
          /* @__PURE__ */ jsx(Text, { variant: "bodyMd", tone: "subdued", as: "p", children: "Click the button below to open the Theme Editor and add the Size Chart block to your product page template." })
        ] }),
        /* @__PURE__ */ jsx(InlineStack, { gap: "300", align: "start", children: /* @__PURE__ */ jsx(Button, { variant: "primary", onClick: handleAddToTheme, children: "Add Block to Theme" }) }),
        /* @__PURE__ */ jsxs(Text, { variant: "bodySm", tone: "subdued", as: "p", children: [
          "After clicking, select your product template in the Theme Editor and click ",
          /* @__PURE__ */ jsx("strong", { children: '"Add block"' }),
          " → ",
          /* @__PURE__ */ jsx("strong", { children: '"Size Chart Button"' }),
          "."
        ] })
      ] }) }) }),
      /* @__PURE__ */ jsx(Layout.Section, { children: /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsx(FormLayout, { children: /* @__PURE__ */ jsxs(BlockStack, { gap: "400", children: [
        /* @__PURE__ */ jsx(Text, { variant: "headingMd", as: "h2", children: "Global Settings" }),
        /* @__PURE__ */ jsx(
          Select,
          {
            label: "Display Type",
            options: [
              { label: "Popup Modal", value: "popup" },
              { label: "Inline Section", value: "inline" },
              { label: "Tab View", value: "tab" }
            ],
            value: displayType,
            onChange: setDisplayType
          }
        ),
        /* @__PURE__ */ jsx(
          TextField,
          {
            label: "Button Text",
            value: buttonText,
            onChange: setButtonText,
            autoComplete: "off"
          }
        ),
        /* @__PURE__ */ jsx(
          Select,
          {
            label: "Button Position",
            options: [
              { label: "Above Add to Cart", value: "above_cart" },
              { label: "Below Add to Cart", value: "below_cart" },
              { label: "Custom Position", value: "custom" }
            ],
            value: buttonPosition,
            onChange: setButtonPosition
          }
        ),
        /* @__PURE__ */ jsx(InlineStack, { align: "end", children: /* @__PURE__ */ jsx(
          Button,
          {
            loading: isSaving,
            onClick: handleSave,
            variant: "primary",
            children: "Save All Settings"
          }
        ) })
      ] }) }) }) })
    ] })
  ] });
}
const route14 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action,
  default: Index,
  loader
}, Symbol.toStringTag, { value: "Module" }));
const serverManifest = { "entry": { "module": "/assets/entry.client-sGlZ36tY.js", "imports": ["/assets/components-tDxpwxgl.js"], "css": [] }, "routes": { "root": { "id": "root", "parentId": void 0, "path": "", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/root-Be7ek8aJ.js", "imports": ["/assets/components-tDxpwxgl.js"], "css": [] }, "routes/webhooks.customers.data_request": { "id": "routes/webhooks.customers.data_request", "parentId": "root", "path": "webhooks/customers/data_request", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/webhooks.customers.data_request-l0sNRNKZ.js", "imports": [], "css": [] }, "routes/webhooks.app.scopes_update": { "id": "routes/webhooks.app.scopes_update", "parentId": "root", "path": "webhooks/app/scopes_update", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/webhooks.app.scopes_update-l0sNRNKZ.js", "imports": [], "css": [] }, "routes/webhooks.customers.redact": { "id": "routes/webhooks.customers.redact", "parentId": "root", "path": "webhooks/customers/redact", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/webhooks.customers.redact-l0sNRNKZ.js", "imports": [], "css": [] }, "routes/webhooks.app.uninstalled": { "id": "routes/webhooks.app.uninstalled", "parentId": "root", "path": "webhooks/app/uninstalled", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/webhooks.app.uninstalled-l0sNRNKZ.js", "imports": [], "css": [] }, "routes/webhooks.shop.redact": { "id": "routes/webhooks.shop.redact", "parentId": "root", "path": "webhooks/shop/redact", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/webhooks.shop.redact-l0sNRNKZ.js", "imports": [], "css": [] }, "routes/api.storefront": { "id": "routes/api.storefront", "parentId": "root", "path": "api/storefront", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/api.storefront-l0sNRNKZ.js", "imports": [], "css": [] }, "routes/auth.login": { "id": "routes/auth.login", "parentId": "root", "path": "auth/login", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/route-CWyVSMSo.js", "imports": ["/assets/components-tDxpwxgl.js", "/assets/styles-BSyzu76O.js", "/assets/Page-DuVb6UBh.js", "/assets/FormLayout-C6T3FKqv.js", "/assets/context-C9RdEj7Q.js"], "css": [] }, "routes/_index": { "id": "routes/_index", "parentId": "root", "path": void 0, "index": true, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/route-BtSmwm3C.js", "imports": ["/assets/components-tDxpwxgl.js"], "css": ["/assets/route-Xpdx9QZl.css"] }, "routes/auth.$": { "id": "routes/auth.$", "parentId": "root", "path": "auth/*", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/auth._-l0sNRNKZ.js", "imports": [], "css": [] }, "routes/app": { "id": "routes/app", "parentId": "root", "path": "app", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": true, "module": "/assets/app-CA8D73rM.js", "imports": ["/assets/components-tDxpwxgl.js", "/assets/styles-BSyzu76O.js", "/assets/context-C9RdEj7Q.js"], "css": [] }, "routes/app.size-charts._index": { "id": "routes/app.size-charts._index", "parentId": "routes/app", "path": "size-charts", "index": true, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/app.size-charts._index-CaHBWo4a.js", "imports": ["/assets/components-tDxpwxgl.js", "/assets/Page-DuVb6UBh.js", "/assets/Select-BGJ-ek7T.js", "/assets/context-C9RdEj7Q.js", "/assets/Image-B0C_elR0.js"], "css": [] }, "routes/app.size-charts.$id": { "id": "routes/app.size-charts.$id", "parentId": "routes/app", "path": "size-charts/:id", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/app.size-charts._id-CvwDmYit.js", "imports": ["/assets/components-tDxpwxgl.js", "/assets/Page-DuVb6UBh.js", "/assets/Select-BGJ-ek7T.js", "/assets/FormLayout-C6T3FKqv.js", "/assets/context-C9RdEj7Q.js", "/assets/Image-B0C_elR0.js"], "css": [] }, "routes/app.settings": { "id": "routes/app.settings", "parentId": "routes/app", "path": "settings", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/app.settings-D7UAlxqD.js", "imports": ["/assets/components-tDxpwxgl.js", "/assets/Page-DuVb6UBh.js", "/assets/Select-BGJ-ek7T.js", "/assets/Banner-CVzbuP6C.js", "/assets/FormLayout-C6T3FKqv.js", "/assets/context-C9RdEj7Q.js"], "css": [] }, "routes/app._index": { "id": "routes/app._index", "parentId": "routes/app", "path": void 0, "index": true, "caseSensitive": void 0, "hasAction": true, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/app._index-b-C9Rd3R.js", "imports": ["/assets/components-tDxpwxgl.js", "/assets/Page-DuVb6UBh.js", "/assets/Select-BGJ-ek7T.js", "/assets/Banner-CVzbuP6C.js", "/assets/FormLayout-C6T3FKqv.js", "/assets/context-C9RdEj7Q.js"], "css": [] } }, "url": "/assets/manifest-80e18c2a.js", "version": "80e18c2a" };
const mode = "production";
const assetsBuildDirectory = "build/client";
const basename = "/";
const future = { "v3_fetcherPersist": true, "v3_relativeSplatPath": true, "v3_throwAbortReason": true, "v3_routeConfig": true, "v3_singleFetch": false, "v3_lazyRouteDiscovery": true, "unstable_optimizeDeps": false };
const isSpaMode = false;
const publicPath = "/";
const entry = { module: entryServer };
const routes = {
  "root": {
    id: "root",
    parentId: void 0,
    path: "",
    index: void 0,
    caseSensitive: void 0,
    module: route0
  },
  "routes/webhooks.customers.data_request": {
    id: "routes/webhooks.customers.data_request",
    parentId: "root",
    path: "webhooks/customers/data_request",
    index: void 0,
    caseSensitive: void 0,
    module: route1
  },
  "routes/webhooks.app.scopes_update": {
    id: "routes/webhooks.app.scopes_update",
    parentId: "root",
    path: "webhooks/app/scopes_update",
    index: void 0,
    caseSensitive: void 0,
    module: route2
  },
  "routes/webhooks.customers.redact": {
    id: "routes/webhooks.customers.redact",
    parentId: "root",
    path: "webhooks/customers/redact",
    index: void 0,
    caseSensitive: void 0,
    module: route3
  },
  "routes/webhooks.app.uninstalled": {
    id: "routes/webhooks.app.uninstalled",
    parentId: "root",
    path: "webhooks/app/uninstalled",
    index: void 0,
    caseSensitive: void 0,
    module: route4
  },
  "routes/webhooks.shop.redact": {
    id: "routes/webhooks.shop.redact",
    parentId: "root",
    path: "webhooks/shop/redact",
    index: void 0,
    caseSensitive: void 0,
    module: route5
  },
  "routes/api.storefront": {
    id: "routes/api.storefront",
    parentId: "root",
    path: "api/storefront",
    index: void 0,
    caseSensitive: void 0,
    module: route6
  },
  "routes/auth.login": {
    id: "routes/auth.login",
    parentId: "root",
    path: "auth/login",
    index: void 0,
    caseSensitive: void 0,
    module: route7
  },
  "routes/_index": {
    id: "routes/_index",
    parentId: "root",
    path: void 0,
    index: true,
    caseSensitive: void 0,
    module: route8
  },
  "routes/auth.$": {
    id: "routes/auth.$",
    parentId: "root",
    path: "auth/*",
    index: void 0,
    caseSensitive: void 0,
    module: route9
  },
  "routes/app": {
    id: "routes/app",
    parentId: "root",
    path: "app",
    index: void 0,
    caseSensitive: void 0,
    module: route10
  },
  "routes/app.size-charts._index": {
    id: "routes/app.size-charts._index",
    parentId: "routes/app",
    path: "size-charts",
    index: true,
    caseSensitive: void 0,
    module: route11
  },
  "routes/app.size-charts.$id": {
    id: "routes/app.size-charts.$id",
    parentId: "routes/app",
    path: "size-charts/:id",
    index: void 0,
    caseSensitive: void 0,
    module: route12
  },
  "routes/app.settings": {
    id: "routes/app.settings",
    parentId: "routes/app",
    path: "settings",
    index: void 0,
    caseSensitive: void 0,
    module: route13
  },
  "routes/app._index": {
    id: "routes/app._index",
    parentId: "routes/app",
    path: void 0,
    index: true,
    caseSensitive: void 0,
    module: route14
  }
};
export {
  serverManifest as assets,
  assetsBuildDirectory,
  basename,
  entry,
  future,
  isSpaMode,
  mode,
  publicPath,
  routes
};
