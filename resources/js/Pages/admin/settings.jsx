import {
  Settings,
  Upload,
  Save,
  Send,
  Eye,
  EyeOff,
  AlertCircle,
  Check,
  X,
  Shield,
  Mail,
  Globe,
  CreditCard,
  Truck,
  Users,
  Image,
  Loader2,
  Plus,
  Trash2,
  Tag,
  Percent,
  DollarSign,
  Copy,
  Calendar,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Edit2,
  Search,
  FileText,
  Bell,
  Landmark,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/shop-data";
import { AdminLayout } from "@/layouts/admin-layout";
import { Suspense, lazy, useState, useRef, useMemo, useEffect } from "react";

const loadRichTextEditor = () => import("@/components/admin/RichTextEditor");
const loadFirebase = () => import("firebase/app").then((mod) => mod.initializeApp);
const loadFirebaseMessaging = () => import("firebase/messaging").then((mod) => ({
  getMessaging: mod.getMessaging,
  getToken: mod.getToken,
  isSupported: mod.isSupported,
}));
const LazyRichTextEditor = lazy(loadRichTextEditor);

const TABS = [
  { id: "general", label: "General & Branding", icon: Globe },
  { id: "homepage", label: "Homepage", icon: Image },
  { id: "navigation", label: "Navigation & Footer", icon: Globe },
  { id: "contact", label: "Contact Page", icon: Mail },
  { id: "blog", label: "Blog Page", icon: FileText },
  { id: "about", label: "About Page", icon: FileText },
  { id: "terms", label: "Terms of Service", icon: FileText },
  { id: "privacy", label: "Privacy Policy", icon: FileText },
  { id: "returns", label: "Return Policy", icon: FileText },
  { id: "coupons", label: "Promo Codes & Discounts", icon: Tag },
  { id: "seo", label: "SEO & Social", icon: Globe },
  { id: "security", label: "Security & Spam", icon: Shield },
  { id: "smtp", label: "Mail & SMTP", icon: Mail },
  { id: "payments", label: "Payments & Gateways", icon: CreditCard },
  { id: "pusher", label: "Realtime Notifications", icon: Bell },
  { id: "shipping", label: "Shipping & Taxes", icon: Truck },
  { id: "staff", label: "Staff & Permissions", icon: Users },
];

const CURRENCIES = ["USD — US Dollar", "EUR — Euro", "GBP — British Pound", "JPY — Japanese Yen", "SEK — Swedish Krona", "PKR - Pakistani Rupee"];
const TIMEZONES = ["UTC-5 (Eastern Standard)", "UTC+0 (London)", "UTC+1 (Central European)", "UTC+5:30 (India)"];
const MAIL_DRIVERS = ["SMTP", "SendGrid", "Amazon SES", "Mailgun"];
const SMTP_ENCRYPTIONS = ["TLS (Port 587)", "SSL (Port 465)", "None (Port 25)"];

const EMPTY_COUPON = {
  code: "",
  discount_type: "percentage",
  value: "",
  min_spend: "",
  max_discount: "",
  usage_limit: "",
  expires_at: "",
  is_active: true,
};
const DEFAULT_CARRIERS = ["DHL Express", "FedEx Priority", "UPS Worldwide", "USPS First Class", "Royal Mail"];

export function AdminSettingsPage({ settings = {}, app_settings: appSettings = {}, allCountries: initialCountries = [], shippingMethods: serverShippingMethods = [], coupons: serverCoupons = [], products = [], categories = [] }) {
  const [activeTab, setActiveTab] = useState("general");
  const [savingGroup, setSavingGroup] = useState(null);
  const [ogImageUploading, setOgImageUploading] = useState(false);
  const [pushStatus, setPushStatus] = useState("idle");
  const [countriesList, setCountriesList] = useState(initialCountries);

  const flattenCategoryOptions = (items = [], depth = 0) => {
    const flattened = [];

    items.forEach((category) => {
      const label = depth === 0 ? category.name : `${"— ".repeat(depth)}${category.name}`;
      flattened.push({ ...category, label });

      if (Array.isArray(category.children) && category.children.length > 0) {
        flattened.push(...flattenCategoryOptions(category.children, depth + 1));
      }
    });

    return flattened;
  };

  const categoryOptions = useMemo(() => flattenCategoryOptions(categories.filter((category) => !category.parent_id)), [categories]);

  useEffect(() => {
    if (countriesList.length === 0) {
      fetch("/api/countries")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setCountriesList(data);
        })
        .catch(console.error);
    }
  }, [countriesList.length]);

  const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") ?? "";

  // 1. General & Branding
  const [general, setGeneral] = useState({
    storeName: "Store",
    tagline: "Precision-Crafted Modern Essentials",
    supportEmail: "",
    phone: "",
    currency: "USD — US Dollar",
    timezone: "UTC-5 (Eastern Standard)",
    orderPrefix: "ATL",
    storeCountries: ["Pakistan"],
    logoLight: "",
    logoDark: "",
    favicon: "",
    tinymceApiKey: "",
    ...(settings.general || {}),
  });

  const [homepage, setHomepage] = useState({
    heroEyebrow: "New Season / 2026 Collection",
    heroTitle: "Discover\nWhat's\nNext.",
    heroDescription: "Curated essentials designed for modern living — made in small runs, built to outlast the season.",
    heroPrimaryLabel: "Shop Collection",
    heroPrimaryUrl: "/shop",
    heroSecondaryLabel: "Explore New Arrivals",
    heroSecondaryUrl: "/shop?sort=newest",
    heroImage: "",
    heroImageAlt: "Model wearing an off-white oversized wool coat against a soft concrete wall",
    heroProductId: "",
    heroBadge: "Just dropped",
    heroEnabled: true,
    categoriesEnabled: true,
    trendingEnabled: true,
    flashSaleEnabled: true,
    bestSellerEnabled: true,
    editorialEnabled: true,
    reviewsEnabled: true,
    newsletterEnabled: true,
    socialGalleryEnabled: true,
    benefitsEnabled: true,
    categoriesEyebrow: "Shop by category",
    categoriesTitle: "Everything, carefully edited.",
    categoriesSubtitle: "Four departments, one standard of quality.",
    categoriesActionLabel: "View all collections",
    categoriesActionUrl: "/shop",
    selectedCategoryIds: [],
    trendingEyebrow: "Trending now",
    trendingTitle: "Products everyone is talking about.",
    trendingSubtitle: "",
    trendingActionLabel: "View all products",
    trendingActionUrl: "/shop",
    trendingMode: "automatic",
    trendingProductIds: [],
    flashSaleEyebrow: "Up to 40% off",
    flashSaleTitle: "The Essentials\nSale",
    flashSaleDescription: "Two days only. Our most-loved pieces, marked down across every department.",
    flashSaleActionLabel: "Shop the sale",
    flashSaleActionUrl: "/shop?sale=true",
    flashSaleImage: "",
    flashSaleDurationHours: 48,
    bestSellerEyebrow: "Customer favorites",
    bestSellerTitle: "The pieces that keep selling out.",
    bestSellerSubtitle: "",
    bestSellerCategoryIds: [],
    editorialEyebrow: "Our philosophy",
    editorialTitle: "More than just shopping.",
    editorialDescription: "Thoughtfully selected products. Exceptional quality. Designed for the way you live — and made by people we know by name.",
    editorialImage: "",
    editorialImageAlt: "A calm minimal living room with a linen sofa and warm daylight",
    editorialStat1Value: "",
    editorialStat1Label: "Makers",
    editorialStat2Value: "",
    editorialStat2Label: "Countries",
    editorialStat3Value: "",
    editorialStat3Label: "Repeat buyers",
    editorialActionLabel: "Our story",
    editorialActionUrl: "/about",
    reviewsEyebrow: "Loved by thousands",
    reviewsTitle: "Reviews that keep us honest.",
    reviewsMode: "original",
    manualReviews: [],
    newsletterEyebrow: "Stay in the loop",
    newsletterTitle: "First access to every drop.",
    newsletterDescription: "Get first access to new drops, exclusive offers and curated collections. No noise, one email a week.",
    newsletterPlaceholder: "Enter your email",
    newsletterButtonLabel: "Subscribe",
    socialEyebrow: "Follow the journey",
    socialTitle: "",
    socialGalleryImages: [],
    ...(settings.homepage || {}),
  });
  const renderSectionToggle = (key, label, description) => {
    const isVisible = homepage[key] ?? true;

    return (
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>
        <button
          type="button"
          onClick={() => setHomepage({ ...homepage, [key]: !isVisible })}
          className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1.5"
          aria-label={isVisible ? `Hide ${label}` : `Show ${label}`}
        >
          {isVisible ? (
            <>
              <ToggleRight className="size-8 text-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Visible</span>
            </>
          ) : (
            <>
              <ToggleLeft className="size-8 text-slate-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Hidden</span>
            </>
          )}
        </button>
      </div>
    );
  };

  const renderHomepageImageField = (field, label) => (
    <div key={field}>
      <div className="flex items-center justify-between gap-3">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
        <label className="flex cursor-pointer items-center gap-1 text-[10px] font-bold text-violet-600 hover:text-violet-800">
          <Upload className="size-3" />
          <span>Upload</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;

              const formData = new FormData();
              formData.append("image", file);
              formData.append("folder", "homepage");

              try {
                const response = await fetch("/admin/api/upload", {
                  method: "POST",
                  headers: { "Accept": "application/json", "X-CSRF-TOKEN": csrfToken() },
                  body: formData,
                });

                const data = await response.json();

                if (!response.ok || !data.url) {
                  throw new Error(data.message || "Upload failed");
                }

                setHomepage((prev) => ({ ...prev, [field]: data.url }));
                toast.success(`${label} uploaded successfully.`);
              } catch (error) {
                toast.error(`${label} upload failed.`);
              }
            }}
          />
        </label>
      </div>
      <input
        type="text"
        value={homepage[field] || ""}
        onChange={(e) => setHomepage({ ...homepage, [field]: e.target.value })}
        placeholder="Paste URL or click Upload"
        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
      />
    </div>
  );

  const [navigation, setNavigation] = useState({
    marqueeText: "Free shipping on orders over {currency}100 • Easy 30-day returns • Use code ATELIER10 for 10% off",
    headerMenuItems: [],
    footerDescription: "Curated essentials for modern living. Designed in Copenhagen, shipped worldwide with sustainable packaging.",
    footerCopyright: "© {year} {store} All rights reserved.",
    footerShopLinks: [], footerServiceLinks: [], footerCompanyLinks: [],
    ...(settings.navigation || {}),
  });
  const [contact, setContact] = useState({
    eyebrow: "Client Services", title: "How can we assist you?", description: "Our client care specialists are on hand 7 days a week to answer questions regarding orders, sizing, materials, and styling.",
    emailTitle: "Email Client Care", emailDescription: "Average reply time: under 2 hours during studio hours.", email: general.supportEmail || "",
    phoneTitle: "Phone Concierge", phoneDescription: "Monday-Saturday, 9:00 AM - 6:00 PM EST.", phone: general.phone || "",
    chatTitle: "Live Stylist Chat", chatDescription: "Instant guidance on garment sizing and curated pairings.", chatButtonLabel: "Start Live Chat Session →",
    messageTitle: "Send a Message", faqTitle: "Frequently Asked Questions", faqDescription: "Find quick answers to common questions.", faqs: [],
    ...(settings.contact || {}),
  });
  const [blogPage, setBlogPage] = useState({
    eyebrow: "A considered point of view",
    title: "The Journal",
    description: "Thoughtful guides, quiet discoveries, and the stories behind the things we choose to live with.",
    supportingText: "A little inspiration, whenever you need it.",
    metaTitle: `Journal | ${general.storeName || "Store"}`,
    metaDescription: `Ideas, guides, and stories from ${general.storeName || "Store"}.`,
    metaKeywords: "",
    ...(settings.blog || {}),
  });
  const [legal, setLegal] = useState({
    about: { eyebrow: `The ${general.storeName || "Store"} Manifesto`, title: "Purity in form. Integrity in craft.", intro: "We exist to counter the culture of disposable trends.", image: "", body: "<h2>Our story</h2><p>We make considered essentials with integrity, quality, and care.</p>", ...(settings.about || {}) },
    terms: { eyebrow: "Legal", title: "Terms of Service", intro: `The terms that govern your use of ${general.storeName || "the store"}.`, body: "<h2>Using our store</h2><p>By using this website, you agree to these terms and our policies.</p>", ...(settings.terms || {}) },
    privacy: { eyebrow: "Legal", title: "Privacy Policy", intro: `How ${general.storeName || "the store"} collects and protects your information.`, body: "<h2>Your privacy matters</h2><p>We use your information only to provide and improve our services.</p>", ...(settings.privacy || {}) },
    returns: { eyebrow: "Returns & Refunds", title: "Return Policy", intro: "Learn how to return an eligible order and receive a refund or exchange.", body: "<h2>Return window</h2><p>Eligible items may be returned within 30 days of delivery. Items must be unused and returned in their original condition with tags and packaging.</p><h2>How to start a return</h2><p>Contact our client care team with your order number to arrange a return. We will provide instructions and a prepaid return label for eligible returns.</p><h2>Refunds</h2><p>After the returned item is received and inspected, approved refunds are sent to the original payment method. Processing times may vary by payment provider.</p><h2>Exchanges</h2><p>Contact our client care team to ask about exchanging an eligible item.</p>", ...(settings.returns || {}) },
  });

  // 2. SEO & Social
  const [seo, setSeo] = useState({
    metaTitle: `${general.storeName || "Store"} — Precision-Crafted Modern Essentials`,
    metaDescription: "Curated audio, timepieces, Mongolian cashmere knitwear, and artisanal home goods.",
    metaKeywords: "luxury essentials, cashmere knitwear, studio headphones, leather accessories",
    ogTitle: `${general.storeName || "Store"} — Modern Essentials`,
    ogDescription: "Curated essentials for conscious modern living.",
    ogImage: "",
    twitterImage: "",
    googleAnalyticsId: "",
    facebookPixelId: "",
    robotsTxt: "User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: /sitemap.xml",
    ...(settings.seo || {}),
  });

  // 3. SMTP
  const [smtp, setSmtp] = useState({
    driver: "SMTP",
    host: "smtp.mailtrap.io",
    port: "587",
    encryption: "TLS (Port 587)",
    username: "",
    password: "",
    fromName: general.storeName || "Store",
    fromEmail: general.supportEmail || "",
    ...(settings.smtp || {}),
  });
  const [smtpPasswordVisible, setSmtpPasswordVisible] = useState(false);
  const [smtpTesting, setSmtpTesting] = useState(false);

  // 4. Payments
  const [payments, setPayments] = useState({
    stripeEnabled: true,
    stripePublishable: "",
    stripeSecret: "",
    paypalEnabled: true,
    paypalClientId: "",
    paypalSecret: "",
    codEnabled: true,
    bankTransferEnabled: false,
    bankName: "",
    bankAccountTitle: "",
    bankAccountNumber: "",
    bankIban: "",
    bankSwift: "",
    bankInstructions: "Please transfer the exact total amount to our bank account. Include your Order Number in the payment reference. Upload your payment screenshot or transfer receipt below.",
    testMode: true,
    ...(settings.payments || {}),
  });
  const [stripeSecretVisible, setStripeSecretVisible] = useState(false);
  const [paypalSecretVisible, setPaypalSecretVisible] = useState(false);

  const [pusher, setPusher] = useState({
    enabled: false,
    key: "",
    secret: "",
    app_id: "",
    cluster: "mt1",
    ...(settings.pusher || {}),
  });

  const [security, setSecurity] = useState({
    recaptchaEnabled: false,
    recaptchaSiteKey: "",
    recaptchaSecretKey: "",
    googleEnabled: false,
    googleClientId: "",
    googleClientSecret: "",
    ...(settings.security || {}),
  });

  // 5. Shipping & Taxes
  const [shipping, setShipping] = useState({
    freeShippingThresholdEnabled: true,
    freeShippingThreshold: 100,
    carriers: DEFAULT_CARRIERS,
    zones: [
      { id: 1, name: "Domestic Free Shipping", condition: `Orders > ${formatPrice(100)}`, rate: "Free", active: true },
      { id: 2, name: "Priority Express (US)", condition: "All US orders", rate: formatPrice(15), active: true },
      { id: 3, name: "International Standard", condition: "All International", rate: formatPrice(25), active: true },
    ],
    tax: { automated: true, flatRate: "8.0", taxIncluded: false },
    ...(settings.shipping || {}),
  });
  const [shippingMethods, setShippingMethods] = useState(serverShippingMethods);
  const [shippingMethodForm, setShippingMethodForm] = useState(null);
  const [carrierInput, setCarrierInput] = useState("");
  const [editingCarrier, setEditingCarrier] = useState(null);

  // 6. Coupons & Promo Codes
  const [coupons, setCoupons] = useState(serverCoupons || []);
  const [couponSearch, setCouponSearch] = useState("");
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [couponForm, setCouponForm] = useState(EMPTY_COUPON);
  const [deleteCouponId, setDeleteCouponId] = useState(null);

  // 7. Staff
  const [staff, setStaff] = useState([
    { id: 1, name: "Alex Rivers", email: "alex@example.com", role: "Super Admin", lastActive: "Just now", avatar: "AR" },
    { id: 2, name: "Sarah Chen", email: "sarah@example.com", role: "Store Manager", lastActive: "2 hours ago", avatar: "SC" },
    { id: 3, name: "Mike Torres", email: "mike@example.com", role: "Fulfillment Agent", lastActive: "Yesterday", avatar: "MT" },
  ]);

  // Generic Save for any Settings Group
  const handleOgImageUpload = async (file) => {
    setOgImageUploading(true);
    const formData = new FormData();
    formData.append("image", file);
    formData.append("folder", "seo-social");

    try {
      const response = await fetch("/admin/api/upload", {
        method: "POST",
        headers: { "X-CSRF-TOKEN": csrfToken() },
        body: formData,
      });
      const result = await response.json();

      if (!response.ok || !result.success || !result.og_image || !result.twitter_image) {
        toast.error(result.message || "Social image upload failed.");
        return;
      }

      setSeo((current) => ({
        ...current,
        ogImage: result.og_image,
        twitterImage: result.twitter_image,
      }));
      toast.success("Social images generated. Save SEO to publish them.");
    } catch {
      toast.error("Social image upload failed. Check your connection and try again.");
    } finally {
      setOgImageUploading(false);
    }
  };

  const handleSaveSettings = async (group, data) => {
    setSavingGroup(group);
    try {
      const res = await fetch("/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": csrfToken() },
        body: JSON.stringify({ group, data }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`${group.charAt(0).toUpperCase() + group.slice(1)} settings saved successfully!`);
        if (group === "pusher") {
          window.location.reload();
        }
        return true;
      } else {
        toast.error(result.message || "Failed to save settings. Please try again.");
        return false;
      }
    } catch {
      toast.error("Network error — settings could not be saved. Check your connection.");
      return false;
    } finally {
      setSavingGroup(null);
    }
  };

  const saveCarrier = async () => {
    const name = carrierInput.trim();
    if (!name) {
      toast.error("Enter a carrier name.");
      return;
    }

    const carriers = Array.isArray(shipping.carriers) ? shipping.carriers : DEFAULT_CARRIERS;
    if (carriers.some((carrier) => carrier.toLowerCase() === name.toLowerCase() && carrier !== editingCarrier)) {
      toast.error("That carrier already exists.");
      return;
    }

    const nextCarriers = editingCarrier
      ? carriers.map((carrier) => carrier === editingCarrier ? name : carrier)
      : [...carriers, name];
    const nextShipping = { ...shipping, carriers: nextCarriers };
    if (await handleSaveSettings("shipping", nextShipping)) {
      setShipping(nextShipping);
      setCarrierInput("");
      setEditingCarrier(null);
    }
  };

  const deleteCarrier = async (carrierToDelete) => {
    if (!window.confirm(`Delete ${carrierToDelete}?`)) return;

    const nextShipping = {
      ...shipping,
      carriers: (Array.isArray(shipping.carriers) ? shipping.carriers : DEFAULT_CARRIERS)
        .filter((carrier) => carrier !== carrierToDelete),
    };
    if (await handleSaveSettings("shipping", nextShipping)) {
      setShipping(nextShipping);
      if (editingCarrier === carrierToDelete) {
        setEditingCarrier(null);
        setCarrierInput("");
      }
    }
  };

  const enableAdminPush = async () => {
    const firebaseConfig = appSettings.firebase;
    if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId || !firebaseConfig?.vapidKey) {
      toast.error("Firebase web push settings are not configured on the server.");
      return;
    }

    setPushStatus("working");
    try {
      const [{ isSupported }, { initializeApp }, { getMessaging, getToken }] = await Promise.all([
        loadFirebaseMessaging(),
        loadFirebase(),
      ]);

      if (!(await isSupported())) throw new Error("This browser does not support web push.");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Notification permission was not granted.");

      const app = initializeApp(firebaseConfig);
      const messaging = getMessaging(app);
      const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
      const token = await getToken(messaging, { vapidKey: firebaseConfig.vapidKey, serviceWorkerRegistration: registration });
      if (!token) throw new Error("Firebase did not return a device token.");

      const response = await fetch("/admin/api/push-token", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": csrfToken() },
        body: JSON.stringify({ token, platform: "web" }),
      });
      if (!response.ok) throw new Error("The device token could not be saved.");
      setPushStatus("enabled");
      toast.success("Admin notifications enabled on this device.");
    } catch (error) {
      setPushStatus("idle");
      toast.error(error.message || "Could not enable admin notifications.");
    }
  };

  const saveShippingMethod = async () => {
    if (!shippingMethodForm?.code?.trim() || !shippingMethodForm?.name?.trim()) {
      toast.error("Method code and name are required.");
      return;
    }
    const editing = Boolean(shippingMethodForm.id);
    const endpoint = editing ? `/admin/shipping-methods/${shippingMethodForm.id}` : "/admin/shipping-methods";
    const res = await fetch(endpoint, {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": csrfToken() },
      body: JSON.stringify({
        ...shippingMethodForm,
        zones: typeof shippingMethodForm.zones === "string"
          ? shippingMethodForm.zones.split(",").map((zone) => zone.trim()).filter(Boolean)
          : shippingMethodForm.zones,
        price: Number(shippingMethodForm.price || 0),
        free_shipping_min: shippingMethodForm.free_shipping_min ? Number(shippingMethodForm.free_shipping_min) : null,
        per_kg_rate: shippingMethodForm.per_kg_rate ? Number(shippingMethodForm.per_kg_rate) : null,
        min_order: shippingMethodForm.min_order ? Number(shippingMethodForm.min_order) : null,
        max_order: shippingMethodForm.max_order ? Number(shippingMethodForm.max_order) : null,
        delivery_min_days: Number(shippingMethodForm.delivery_min_days || 0),
        delivery_max_days: Number(shippingMethodForm.delivery_max_days || 0),
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      toast.error(data.message || "Unable to save shipping method.");
      return;
    }
    setShippingMethods((prev) => editing ? prev.map((method) => method.id === data.method.id ? data.method : method) : [...prev, data.method]);
    setShippingMethodForm(null);
    toast.success(`Shipping method ${editing ? "updated" : "created"}.`);
  };

  const toggleShippingMethod = async (method) => {
    const res = await fetch(`/admin/shipping-methods/${method.id}/toggle`, { method: "PATCH", headers: { "X-CSRF-TOKEN": csrfToken() } });
    const data = await res.json();
    if (res.ok && data.success) setShippingMethods((prev) => prev.map((item) => item.id === method.id ? { ...item, active: data.active } : item));
  };

  const deleteShippingMethod = async (method) => {
    if (!window.confirm(`Delete ${method.name}?`)) return;
    const res = await fetch(`/admin/shipping-methods/${method.id}`, { method: "DELETE", headers: { "X-CSRF-TOKEN": csrfToken() } });
    if (res.ok) setShippingMethods((prev) => prev.filter((item) => item.id !== method.id));
  };

  // Coupon Operations
  const handleSaveCoupon = async () => {
    if (!couponForm.code.trim() || !couponForm.value) {
      toast.error("Promo code and discount value are required.");
      return;
    }

    try {
      const isEdit = !!editingCoupon;
      const endpoint = isEdit ? `/admin/settings/coupons/${editingCoupon.id}` : "/admin/settings/coupons";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": csrfToken() },
        body: JSON.stringify({
          code: couponForm.code.toUpperCase().trim(),
          discount_type: couponForm.discount_type,
          value: parseFloat(couponForm.value),
          min_spend: couponForm.min_spend ? parseFloat(couponForm.min_spend) : null,
          max_discount: couponForm.max_discount ? parseFloat(couponForm.max_discount) : null,
          usage_limit: couponForm.usage_limit ? parseInt(couponForm.usage_limit) : null,
          expires_at: couponForm.expires_at || null,
          is_active: couponForm.is_active,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        if (isEdit) {
          setCoupons((prev) => prev.map((c) => (c.id === editingCoupon.id ? data.coupon : c)));
          toast.success(`Coupon "${data.coupon.code}" updated!`);
        } else {
          setCoupons((prev) => [data.coupon, ...prev]);
          toast.success(`Coupon "${data.coupon.code}" created!`);
        }
        setCouponModalOpen(false);
        setCouponForm(EMPTY_COUPON);
        setEditingCoupon(null);
      } else {
        toast.error(data.message || "Failed to save coupon");
      }
    } catch {
      toast.error("An error occurred while saving the coupon.");
    }
  };

  const handleToggleCoupon = async (coupon) => {
    try {
      const res = await fetch(`/admin/settings/coupons/${coupon.id}/toggle`, {
        method: "PATCH",
        headers: { "X-CSRF-TOKEN": csrfToken() },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === coupon.id ? { ...c, is_active: data.is_active } : c))
        );
        toast.success(`Coupon "${coupon.code}" is now ${data.is_active ? "Active" : "Disabled"}`);
      }
    } catch {
      toast.error("Failed to toggle coupon status.");
    }
  };

  const handleDeleteCoupon = async (id) => {
    try {
      const res = await fetch(`/admin/settings/coupons/${id}`, {
        method: "DELETE",
        headers: { "X-CSRF-TOKEN": csrfToken() },
      });
      if (res.ok) {
        setCoupons((prev) => prev.filter((c) => c.id !== id));
        toast.success("Coupon deleted.");
      }
    } catch {
      toast.error("Failed to delete coupon.");
    } finally {
      setDeleteCouponId(null);
    }
  };

  const openEditCoupon = (coupon) => {
    setEditingCoupon(coupon);
    setCouponForm({
      code: coupon.code,
      discount_type: coupon.discount_type,
      value: coupon.value || coupon.discount_value || "",
      min_spend: coupon.min_spend || "",
      max_discount: coupon.max_discount || "",
      usage_limit: coupon.usage_limit || "",
      expires_at: coupon.expires_at ? coupon.expires_at.slice(0, 10) : "",
      is_active: !!coupon.is_active,
    });
    setCouponModalOpen(true);
  };

  const filteredCoupons = useMemo(() => {
    if (!couponSearch.trim()) return coupons;
    return coupons.filter((c) => c.code.toLowerCase().includes(couponSearch.toLowerCase()));
  }, [coupons, couponSearch]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Store Settings & Configuration</h1>
        <p className="text-xs text-slate-500 mt-1">Configure global store rules, payment gateways, shipping zones, and promotional discounts.</p>

      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Settings Tabs Sidebar */}
        <aside className="w-full lg:w-64 lg:shrink-0 lg:sticky lg:top-24">
          <nav className="rounded-3xl border border-slate-200 bg-white p-2 shadow-xs space-y-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all text-left",
                  activeTab === tab.id ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <tab.icon className="size-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.id === "coupons" && (
                  <span className={cn("ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold", activeTab === tab.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600")}>
                    {coupons.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Settings Content */}
        <div className="flex-1 space-y-5 w-full">
          {/* ============ 1. GENERAL & BRANDING ============ */}
          {activeTab === "general" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Store Profile</h2>
                    <p className="text-xs text-slate-500">Legal identity, customer service channels, and base currency.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveSettings("general", general)}
                    disabled={savingGroup === "general"}
                    className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Save className="size-3.5" />
                    <span>{savingGroup === "general" ? "Saving..." : "Save Changes"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Legal Store Name</label>
                    <input
                      type="text"
                      value={general.storeName}
                      onChange={(e) => setGeneral({ ...general, storeName: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Store Tagline / Slogan</label>
                    <input
                      type="text"
                      value={general.tagline || ""}
                      onChange={(e) => setGeneral({ ...general, tagline: e.target.value })}
                      placeholder="e.g. Precision-Crafted Modern Essentials"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Customer Support Email</label>
                    <input
                      type="email"
                      value={general.supportEmail}
                      onChange={(e) => setGeneral({ ...general, supportEmail: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Customer Phone</label>
                    <input
                      type="text"
                      value={general.phone}
                      onChange={(e) => setGeneral({ ...general, phone: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Primary Currency</label>
                    <select
                      value={general.currency}
                      onChange={(e) => setGeneral({ ...general, currency: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Store Timezone</label>
                    <select
                      value={general.timezone}
                      onChange={(e) => setGeneral({ ...general, timezone: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    >
                      {TIMEZONES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Order Number Prefix</label>
                    <input
                      type="text"
                      value={general.orderPrefix || ""}
                      onChange={(e) => setGeneral({ ...general, orderPrefix: e.target.value.toUpperCase() })}
                      placeholder="e.g. ATL or ELY"
                      maxLength={8}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs uppercase focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-slate-400 font-mono">
                      Orders format: #{general.orderPrefix || "ATL"}-000001
                    </p>
                  </div>
                </div>

                {/* Store Countries (Checkout Multi-Select) */}
                <div className="pt-6 border-t border-slate-100 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                        <Globe className="size-3.5 text-slate-600" />
                        <span>Enabled Store Countries (Checkout)</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Select the countries your store operates in. If only 1 country is selected, the country select box at checkout is hidden automatically. If multiple countries are selected, customers will choose their country at checkout.
                      </p>
                    </div>
                    <span className="self-start sm:self-auto inline-flex items-center text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                      {(general.storeCountries || []).length} Selected
                    </span>
                  </div>

                  {/* Selected badges */}
                  <div className="flex flex-wrap gap-2 min-h-[46px] p-2.5 rounded-xl border border-slate-200 bg-slate-50/60">
                    {(Array.isArray(general.storeCountries) && general.storeCountries.length > 0) ? (
                      general.storeCountries.map((cName) => {
                        const countryObj = countriesList.find((c) => c.name === cName);
                        return (
                          <span
                            key={cName}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-800 shadow-xs transition-all hover:border-slate-300"
                          >
                            <span className="text-sm leading-none">{countryObj?.emoji || "🌐"}</span>
                            <span>{cName}</span>
                            <button
                              type="button"
                              onClick={() => {
                                if ((general.storeCountries || []).length <= 1) {
                                  toast.error("At least one store country must remain selected.");
                                  return;
                                }
                                setGeneral({
                                  ...general,
                                  storeCountries: general.storeCountries.filter((c) => c !== cName),
                                });
                              }}
                              className="ml-0.5 text-slate-400 hover:text-rose-600 rounded-full hover:bg-slate-100 p-0.5 transition-colors"
                              title={`Remove ${cName}`}
                            >
                              <X className="size-3" />
                            </button>
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-xs text-slate-400 self-center">No countries selected. Please add at least one country below.</span>
                    )}
                  </div>

                  {/* Add country select box & quick actions */}
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="relative w-full sm:w-80">
                      <select
                        value=""
                        onChange={(e) => {
                          const val = e.target.value;
                          if (!val) return;
                          const current = Array.isArray(general.storeCountries) ? general.storeCountries : [];
                          if (!current.includes(val)) {
                            setGeneral({
                              ...general,
                              storeCountries: [...current, val],
                            });
                          }
                        }}
                        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      >
                        <option value="">+ Add country to store...</option>
                        {countriesList
                          .filter((c) => !(general.storeCountries || []).includes(c.name))
                          .map((c) => (
                            <option key={c.id} value={c.name}>
                              {c.emoji ? `${c.emoji} ` : ""}{c.name} ({c.iso2})
                            </option>
                          ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setGeneral({
                          ...general,
                          storeCountries: ["Pakistan"],
                        });
                        toast.info("Reset store country to Pakistan.");
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 underline underline-offset-2 px-1"
                    >
                      Reset to Pakistan only
                    </button>
                  </div>
                </div>

                {/* TinyMCE API Key */}
                <div className="pt-6 border-t border-slate-100 space-y-3">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Rich Text Editor (TinyMCE)</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Paste your TinyMCE API key here to enable the rich text editor on product pages.{" "}
                      <a href="https://www.tiny.cloud/my-account/integrate/" target="_blank" rel="noopener noreferrer" className="text-violet-600 hover:underline">Get a free key →</a>
                    </p>
                  </div>
                  <div className="max-w-lg">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">TinyMCE API Key</label>
                    <input
                      type="text"
                      value={general.tinymceApiKey || ""}
                      onChange={(e) => setGeneral({ ...general, tinymceApiKey: e.target.value })}
                      placeholder="e.g. no-api-key or your real key from tiny.cloud"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Brand Assets & Logos */}
                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Brand Assets & Logos</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Configure store logos for light/dark modes and the browser favicon.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Light Logo */}
                    <div className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700">Logo (Light)</label>
                        <label className="flex items-center gap-1 cursor-pointer text-[10px] font-bold text-violet-600 hover:text-violet-800">
                          <Upload className="size-3" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const fd = new FormData();
                              fd.append("image", file);
                              fd.append("folder", "branding");
                              try {
                                const res = await fetch("/admin/api/upload", { method: "POST", headers: { "X-CSRF-TOKEN": csrfToken() }, body: fd });
                                const d = await res.json();
                                if (res.ok && d.url) {
                                  setGeneral((g) => ({ ...g, logoLight: d.url }));
                                  toast.success("Light logo uploaded!");
                                }
                              } catch { toast.error("Upload failed"); }
                            }}
                          />
                        </label>
                      </div>
                      <input
                        type="url"
                        value={general.logoLight || ""}
                        onChange={(e) => setGeneral({ ...general, logoLight: e.target.value })}
                        placeholder="Paste URL or click Upload"
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs focus:border-slate-900 focus:outline-none"
                      />
                      <div className="h-16 w-full rounded-xl border border-slate-300 bg-slate-900 flex items-center justify-center p-2 overflow-hidden">
                        {general.logoLight ? (
                          <img src={general.logoLight} alt="Light Logo Preview" className="max-h-full object-contain" />
                        ) : (
                          <span className="text-xs font-bold tracking-tight text-white">{general.storeName || "Store"}</span>
                        )}
                      </div>
                    </div>

                    {/* Dark Logo */}
                    <div className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700">Logo (Dark)</label>
                        <label className="flex items-center gap-1 cursor-pointer text-[10px] font-bold text-violet-600 hover:text-violet-800">
                          <Upload className="size-3" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const fd = new FormData();
                              fd.append("image", file);
                              fd.append("folder", "branding");
                              try {
                                const res = await fetch("/admin/api/upload", { method: "POST", headers: { "X-CSRF-TOKEN": csrfToken() }, body: fd });
                                const d = await res.json();
                                if (res.ok && d.url) {
                                  setGeneral((g) => ({ ...g, logoDark: d.url }));
                                  toast.success("Dark logo uploaded!");
                                }
                              } catch { toast.error("Upload failed"); }
                            }}
                          />
                        </label>
                      </div>
                      <input
                        type="url"
                        value={general.logoDark || ""}
                        onChange={(e) => setGeneral({ ...general, logoDark: e.target.value })}
                        placeholder="Paste URL or click Upload"
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs focus:border-slate-900 focus:outline-none"
                      />
                      <div className="h-16 w-full rounded-xl border border-slate-200 bg-white flex items-center justify-center p-2 overflow-hidden shadow-2xs">
                        {general.logoDark ? (
                          <img src={general.logoDark} alt="Dark Logo Preview" className="max-h-full object-contain" />
                        ) : (
                          <span className="text-xs font-bold tracking-tight text-slate-900">{general.storeName || "Store"}</span>
                        )}
                      </div>
                    </div>

                    {/* Favicon */}
                    <div className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700">Browser Favicon</label>
                        <label className="flex items-center gap-1 cursor-pointer text-[10px] font-bold text-violet-600 hover:text-violet-800">
                          <Upload className="size-3" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const fd = new FormData();
                              fd.append("image", file);
                              fd.append("folder", "branding");
                              try {
                                const res = await fetch("/admin/api/upload", { method: "POST", headers: { "X-CSRF-TOKEN": csrfToken() }, body: fd });
                                const d = await res.json();
                                if (res.ok && d.url) {
                                  setGeneral((g) => ({ ...g, favicon: d.url }));
                                  toast.success("Favicon uploaded!");
                                }
                              } catch { toast.error("Upload failed"); }
                            }}
                          />
                        </label>
                      </div>
                      <input
                        type="url"
                        value={general.favicon || ""}
                        onChange={(e) => setGeneral({ ...general, favicon: e.target.value })}
                        placeholder="Paste URL or click Upload"
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs focus:border-slate-900 focus:outline-none"
                      />
                      <div className="h-16 w-full rounded-xl border border-slate-200 bg-white flex items-center justify-center p-2 overflow-hidden shadow-2xs">
                        {general.favicon ? (
                          <img src={general.favicon} alt="Favicon Preview" className="size-8 object-contain" />
                        ) : (
                          <div className="grid size-8 place-items-center rounded-lg bg-slate-900 text-white font-bold text-xs">A</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "navigation" && (
            <div className="space-y-5">
              <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div><h2 className="text-base font-bold text-slate-900">Navigation & Footer</h2><p className="mt-0.5 text-xs text-slate-500">Manage the marquee, header menu, footer links, and legal copy.</p></div>
                  <button type="button" onClick={() => handleSaveSettings("navigation", navigation)} disabled={savingGroup === "navigation"} className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white disabled:opacity-50"><Save className="size-3.5" />{savingGroup === "navigation" ? "Saving..." : "Save Changes"}</button>
                </div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Top Bar Marquee Text</label>
                <input value={navigation.marqueeText || ""} onChange={(e) => setNavigation({ ...navigation, marqueeText: e.target.value })} className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                <div className="border-t border-slate-100 pt-5"><h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Header Menu</h3><p className="mt-1 text-[11px] text-slate-400">Choose Page, Category, or Custom URL for each item.</p>
                  {(navigation.headerMenuItems || []).map((item, index) => (
                    <div key={index} className="mt-3 grid grid-cols-[1fr_140px_1fr_auto] gap-2">
                      <input value={item.label || ""} onChange={(e) => setNavigation({ ...navigation, headerMenuItems: navigation.headerMenuItems.map((x, i) => i === index ? { ...x, label: e.target.value } : x) })} placeholder="Label" className="h-9 rounded-lg border border-slate-200 px-2 text-xs" />
                      <select value={item.type || "page"} onChange={(e) => setNavigation({ ...navigation, headerMenuItems: navigation.headerMenuItems.map((x, i) => i === index ? { ...x, type: e.target.value, target: "" } : x) })} className="h-9 rounded-lg border border-slate-200 px-2 text-xs"><option value="page">Page</option><option value="category">Category</option><option value="custom">Custom URL</option></select>
                      {item.type === "category" ? <select value={item.target || ""} onChange={(e) => setNavigation({ ...navigation, headerMenuItems: navigation.headerMenuItems.map((x, i) => i === index ? { ...x, target: e.target.value } : x) })} className="h-9 rounded-lg border border-slate-200 px-2 text-xs"><option value="">Select category</option>{categoryOptions.map((c) => <option key={`${c.id}-${c.parent_id ?? "root"}`} value={c.id}>{c.label}</option>)}</select> : item.type === "page" ? <select value={item.target || ""} onChange={(e) => setNavigation({ ...navigation, headerMenuItems: navigation.headerMenuItems.map((x, i) => i === index ? { ...x, target: e.target.value } : x) })} className="h-9 rounded-lg border border-slate-200 px-2 text-xs"><option value="">Select page</option><option value="shop">Shop</option><option value="about">About</option><option value="contact">Contact</option><option value="wishlist">Wishlist</option><option value="account">Account</option><option value="blog">Blog</option></select> : <input value={item.target || ""} onChange={(e) => setNavigation({ ...navigation, headerMenuItems: navigation.headerMenuItems.map((x, i) => i === index ? { ...x, target: e.target.value } : x) })} placeholder="https://... or /path" className="h-9 rounded-lg border border-slate-200 px-2 text-xs" />}
                      <button type="button" onClick={() => setNavigation({ ...navigation, headerMenuItems: navigation.headerMenuItems.filter((_, i) => i !== index) })} className="grid size-9 place-items-center rounded-lg text-red-500 hover:bg-red-50"><Trash2 className="size-3.5" /></button>
                    </div>
                  ))}
                  <button type="button" onClick={() => setNavigation({ ...navigation, headerMenuItems: [...(navigation.headerMenuItems || []), { label: "New link", type: "page", target: "shop" }] })} className="mt-3 flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-bold"><Plus className="size-3.5" /> Add menu item</button>
                </div>
                <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  {[['footerDescription', 'Footer Description'], ['footerCopyright', 'Copyright Text']].map(([field, label]) => <div key={field} className="sm:col-span-2"><label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label><textarea rows={2} value={navigation[field] || ""} onChange={(e) => setNavigation({ ...navigation, [field]: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" /></div>)}
                </div>
                {[["footerShopLinks", "Shop Links"], ["footerServiceLinks", "Service Links"], ["footerCompanyLinks", "Company Links"]].map(([group, title]) => (
                  <div key={group} className="border-t border-slate-100 pt-5"><h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">{title}</h3>
                    {(navigation[group] || []).map((item, index) => (
                      <div key={index} className="mt-3 grid grid-cols-[1fr_120px_1fr_auto] gap-2">
                        <input value={item.label || ""} onChange={(e) => setNavigation({ ...navigation, [group]: navigation[group].map((x, i) => i === index ? { ...x, label: e.target.value } : x) })} placeholder="Label" className="h-9 rounded-lg border border-slate-200 px-2 text-xs" />
                        <select value={item.type || "page"} onChange={(e) => setNavigation({ ...navigation, [group]: navigation[group].map((x, i) => i === index ? { ...x, type: e.target.value, target: "" } : x) })} className="h-9 rounded-lg border border-slate-200 px-2 text-xs"><option value="page">Page</option><option value="category">Category</option><option value="custom">Custom URL</option></select>
                        {item.type === "category" ? <select value={item.target || ""} onChange={(e) => setNavigation({ ...navigation, [group]: navigation[group].map((x, i) => i === index ? { ...x, target: e.target.value } : x) })} className="h-9 rounded-lg border border-slate-200 px-2 text-xs"><option value="">Select category</option>{categoryOptions.map((c) => <option key={`${c.id}-${c.parent_id ?? "root"}`} value={c.slug}>{c.label}</option>)}</select> : item.type === "page" ? <select value={item.target || ""} onChange={(e) => setNavigation({ ...navigation, [group]: navigation[group].map((x, i) => i === index ? { ...x, target: e.target.value } : x) })} className="h-9 rounded-lg border border-slate-200 px-2 text-xs"><option value="">Select page</option><option value="shop">Shop</option><option value="about">About</option><option value="contact">Contact</option><option value="wishlist">Wishlist</option><option value="account">Account</option><option value="blog">Blog</option></select> : <input value={item.target || ""} onChange={(e) => setNavigation({ ...navigation, [group]: navigation[group].map((x, i) => i === index ? { ...x, target: e.target.value } : x) })} placeholder="https://... or /path" className="h-9 rounded-lg border border-slate-200 px-2 text-xs" />}
                        <button type="button" onClick={() => setNavigation({ ...navigation, [group]: navigation[group].filter((_, i) => i !== index) })} className="grid size-9 place-items-center rounded-lg text-red-500 hover:bg-red-50"><Trash2 className="size-3.5" /></button>
                      </div>
                    ))}
                    <button type="button" onClick={() => setNavigation({ ...navigation, [group]: [...(navigation[group] || []), { label: "New link", type: "page", target: "shop" }] })} className="mt-3 flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-bold"><Plus className="size-3.5" /> Add link</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "contact" && (
            <div className="space-y-5">
              <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4"><div><h2 className="text-base font-bold text-slate-900">Contact Page</h2><p className="mt-0.5 text-xs text-slate-500">Manage contact copy and frequently asked questions.</p></div><button type="button" onClick={() => handleSaveSettings("contact", contact)} disabled={savingGroup === "contact"} className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white disabled:opacity-50"><Save className="size-3.5" />{savingGroup === "contact" ? "Saving..." : "Save Changes"}</button></div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{[["eyebrow", "Eyebrow"], ["title", "Page Title"], ["description", "Page Description"], ["emailTitle", "Email Card Title"], ["emailDescription", "Email Card Description"], ["email", "Support Email"], ["phoneTitle", "Phone Card Title"], ["phoneDescription", "Phone Card Description"], ["phone", "Phone Number"], ["chatTitle", "Chat Card Title"], ["chatDescription", "Chat Card Description"], ["chatButtonLabel", "Chat Button Label"], ["messageTitle", "Message Form Title"], ["faqTitle", "FAQ Title"], ["faqDescription", "FAQ Description"], ["metaTitle", "Meta Title"], ["metaDescription", "Meta Description"], ["metaKeywords", "Meta Keywords"]].map(([field, label]) => <div key={field} className={field === "description" || field === "faqDescription" || field === "metaDescription" || field === "chatDescription" ? "sm:col-span-2" : ""}><label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label><input value={contact[field] || ""} onChange={(e) => setContact({ ...contact, [field]: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" /></div>)}</div>
                <div className="space-y-3 border-t border-slate-100 pt-5"><div className="flex items-center justify-between"><h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Frequently Asked Questions</h3><button type="button" onClick={() => setContact({ ...contact, faqs: [...(contact.faqs || []), { id: Date.now(), category: "General", q: "", a: "" }] })} className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-bold"><Plus className="size-3.5" /> Add FAQ</button></div>{(contact.faqs || []).map((faq, index) => <div key={faq.id || index} className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]"><input value={faq.category || ""} placeholder="Category" onChange={(e) => setContact({ ...contact, faqs: contact.faqs.map((x, i) => i === index ? { ...x, category: e.target.value } : x) })} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs" /><input value={faq.q || ""} placeholder="Question" onChange={(e) => setContact({ ...contact, faqs: contact.faqs.map((x, i) => i === index ? { ...x, q: e.target.value } : x) })} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs" /><button type="button" onClick={() => setContact({ ...contact, faqs: contact.faqs.filter((x) => x.id !== faq.id) })} className="grid size-9 place-items-center rounded-lg text-red-500 hover:bg-red-50"><Trash2 className="size-3.5" /></button></div><textarea value={faq.a || ""} placeholder="Answer" onChange={(e) => setContact({ ...contact, faqs: contact.faqs.map((x, i) => i === index ? { ...x, a: e.target.value } : x) })} rows={3} className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs" /></div>)}{(contact.faqs || []).length === 0 && <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-400">No custom FAQs configured. Add one to replace the default FAQ list.</p>}</div>
              </div>
            </div>
          )}

          {activeTab === "blog" && (
            <div className="space-y-5">
              <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div><h2 className="text-base font-bold text-slate-900">Blog Page</h2><p className="mt-0.5 text-xs text-slate-500">Edit the blog archive heading, introductory copy, and search metadata.</p></div>
                  <button type="button" onClick={() => handleSaveSettings("blog", blogPage)} disabled={savingGroup === "blog"} className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white disabled:opacity-50"><Save className="size-3.5" />{savingGroup === "blog" ? "Saving..." : "Save Page"}</button>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    ["eyebrow", "Eyebrow"],
                    ["title", "Page Heading"],
                    ["supportingText", "Supporting Text"],
                    ["metaTitle", "SEO Title"],
                    ["metaKeywords", "SEO Keywords"],
                  ].map(([field, label]) => <label key={field} className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}<input value={blogPage[field] || ""} onChange={(event) => setBlogPage({ ...blogPage, [field]: event.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-normal normal-case tracking-normal" /></label>)}
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 sm:col-span-2">Page Description<textarea rows={3} value={blogPage.description || ""} onChange={(event) => setBlogPage({ ...blogPage, description: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-normal normal-case tracking-normal" /></label>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 sm:col-span-2">SEO Description<textarea rows={3} maxLength={320} value={blogPage.metaDescription || ""} onChange={(event) => setBlogPage({ ...blogPage, metaDescription: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-normal normal-case tracking-normal" /></label>
                </div>
              </div>
            </div>
          )}

          {(activeTab === "about" || activeTab === "terms" || activeTab === "privacy" || activeTab === "returns") && (() => {
            const data = legal[activeTab];
            const label = activeTab === "about" ? "About Page" : activeTab === "terms" ? "Terms of Service" : activeTab === "privacy" ? "Privacy Policy" : "Return Policy";
            return (
              <div className="space-y-5">
                <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">{label}</h2>
                      <p className="mt-0.5 text-xs text-slate-500">{activeTab === "about" ? "Edit the About page content blocks and image URLs." : "Edit this public page with rich text formatting."}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSaveSettings(activeTab, data)}
                      disabled={savingGroup === activeTab}
                      className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                    >
                      <Save className="size-3.5" />
                      {savingGroup === activeTab ? "Saving..." : "Save Page"}
                    </button>
                  </div>

                  {activeTab === "about" ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input value={data.eyebrow || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, eyebrow: e.target.value } })} placeholder="Eyebrow" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        <input value={data.title || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, title: e.target.value } })} placeholder="Main Title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        <textarea value={data.intro || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, intro: e.target.value } })} placeholder="Intro paragraph" rows={3} className="sm:col-span-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                        <div className="sm:col-span-2">
                          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Hero Image</label>
                            <label className="flex cursor-pointer items-center gap-1 text-[10px] font-bold text-violet-600 hover:text-violet-800">
                              <Upload className="size-3" />
                              <span>Upload</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const fd = new FormData();
                                  fd.append("image", file);
                                  fd.append("folder", "about");
                                  try {
                                    const res = await fetch("/admin/api/upload", { method: "POST", headers: { "X-CSRF-TOKEN": csrfToken() }, body: fd });
                                    const d = await res.json();
                                    if (res.ok && d.url) {
                                      setLegal((prev) => ({ ...prev, about: { ...prev.about, image: d.url } }));
                                      toast.success("About hero image uploaded!");
                                    }
                                  } catch {
                                    toast.error("About hero image upload failed.");
                                  }
                                }}
                              />
                            </label>
                          </div>
                          <input
                            value={data.image || ""}
                            onChange={(e) => setLegal({ ...legal, about: { ...data, image: e.target.value } })}
                            placeholder="Paste URL or click Upload"
                            className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs"
                          />
                        </div>
                        <input value={data.imageAlt || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, imageAlt: e.target.value } })} placeholder="Hero Image Alt Text" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <input value={data.storyEyebrow || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, storyEyebrow: e.target.value } })} placeholder="Story Eyebrow" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        <input value={data.storyTitle || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, storyTitle: e.target.value } })} placeholder="Story Title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        <textarea value={data.storyBody1 || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, storyBody1: e.target.value } })} placeholder="Story paragraph 1" rows={3} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                        <textarea value={data.storyBody2 || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, storyBody2: e.target.value } })} placeholder="Story paragraph 2" rows={3} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                        <input value={data.storyStat1Value || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, storyStat1Value: e.target.value } })} placeholder="Stat 1 value" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        <input value={data.storyStat1Label || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, storyStat1Label: e.target.value } })} placeholder="Stat 1 label" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        <input value={data.storyStat2Value || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, storyStat2Value: e.target.value } })} placeholder="Stat 2 value" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        <input value={data.storyStat2Label || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, storyStat2Label: e.target.value } })} placeholder="Stat 2 label" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                      </div>

                      <div className="space-y-3 border-t border-slate-100 pt-5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Our Standard Cards</h3>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <input value={data.standardsEyebrow || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, standardsEyebrow: e.target.value } })} placeholder="Standards eyebrow" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.standardsTitle || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, standardsTitle: e.target.value } })} placeholder="Standards title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.standards1Title || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, standards1Title: e.target.value } })} placeholder="Card 1 title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.standards1Description || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, standards1Description: e.target.value } })} placeholder="Card 1 description" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.standards2Title || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, standards2Title: e.target.value } })} placeholder="Card 2 title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.standards2Description || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, standards2Description: e.target.value } })} placeholder="Card 2 description" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.standards3Title || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, standards3Title: e.target.value } })} placeholder="Card 3 title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.standards3Description || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, standards3Description: e.target.value } })} placeholder="Card 3 description" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.standards4Title || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, standards4Title: e.target.value } })} placeholder="Card 4 title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.standards4Description || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, standards4Description: e.target.value } })} placeholder="Card 4 description" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        </div>
                      </div>

                      <div className="space-y-3 border-t border-slate-100 pt-5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Global Footprint Cards</h3>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <input value={data.footprintEyebrow || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprintEyebrow: e.target.value } })} placeholder="Footprint eyebrow" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.footprintTitle || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprintTitle: e.target.value } })} placeholder="Footprint title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <textarea value={data.footprintDescription || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprintDescription: e.target.value } })} placeholder="Footprint description" rows={2} className="md:col-span-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                          <input value={data.footprint1Label || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint1Label: e.target.value } })} placeholder="Location 1 label" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.footprint1Title || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint1Title: e.target.value } })} placeholder="Location 1 title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <textarea value={data.footprint1Description || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint1Description: e.target.value } })} placeholder="Location 1 description" rows={2} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                          <input value={data.footprint2Label || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint2Label: e.target.value } })} placeholder="Location 2 label" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.footprint2Title || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint2Title: e.target.value } })} placeholder="Location 2 title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <textarea value={data.footprint2Description || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint2Description: e.target.value } })} placeholder="Location 2 description" rows={2} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                          <input value={data.footprint3Label || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint3Label: e.target.value } })} placeholder="Location 3 label" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.footprint3Title || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint3Title: e.target.value } })} placeholder="Location 3 title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <textarea value={data.footprint3Description || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint3Description: e.target.value } })} placeholder="Location 3 description" rows={2} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                          <input value={data.footprint4Label || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint4Label: e.target.value } })} placeholder="Location 4 label" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.footprint4Title || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint4Title: e.target.value } })} placeholder="Location 4 title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <textarea value={data.footprint4Description || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, footprint4Description: e.target.value } })} placeholder="Location 4 description" rows={2} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                        </div>
                      </div>

                      <div className="space-y-3 border-t border-slate-100 pt-5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Call to Action</h3>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <input value={data.ctaTitle || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, ctaTitle: e.target.value } })} placeholder="CTA title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.ctaDescription || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, ctaDescription: e.target.value } })} placeholder="CTA description" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.actionLabel || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, actionLabel: e.target.value } })} placeholder="Button label" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.actionUrl || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, actionUrl: e.target.value } })} placeholder="Button URL" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        </div>
                      </div>

                      <div className="space-y-3 border-t border-slate-100 pt-5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">SEO Metadata</h3>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <input value={data.metaTitle || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, metaTitle: e.target.value } })} placeholder="Meta Title" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <input value={data.metaKeywords || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, metaKeywords: e.target.value } })} placeholder="Meta Keywords" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                          <textarea value={data.metaDescription || ""} onChange={(e) => setLegal({ ...legal, about: { ...data, metaDescription: e.target.value } })} placeholder="Meta Description" rows={3} className="md:col-span-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input value={data.eyebrow || ""} onChange={(e) => setLegal({ ...legal, [activeTab]: { ...data, eyebrow: e.target.value } })} placeholder="Eyebrow (e.g. Legal)" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        <input value={data.title || ""} onChange={(e) => setLegal({ ...legal, [activeTab]: { ...data, title: e.target.value } })} placeholder="Title (e.g. Terms of Service)" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
                        <input value={data.intro || ""} onChange={(e) => setLegal({ ...legal, [activeTab]: { ...data, intro: e.target.value } })} placeholder="Introduction paragraph" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs sm:col-span-2" />
                      </div>
                      <div className="overflow-hidden rounded-xl border border-slate-200">
                        <LazyRichTextEditor
                          value={data.body || ""}
                          onChange={(body) => setLegal({ ...legal, [activeTab]: { ...data, body } })}
                          placeholder={`Write ${label} content here...`}
                          height={380}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {activeTab === "homepage" && (
            <div className="space-y-5">
              <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Homepage Hero</h2>
                    <p className="mt-0.5 text-xs text-slate-500">Manage the first section and choose the product shown on the right.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveSettings("homepage", homepage)}
                    disabled={savingGroup === "homepage"}
                    className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Save className="size-3.5" />
                    <span>{savingGroup === "homepage" ? "Saving..." : "Save Changes"}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Hero Visibility</p>
                    <p className="mt-1 text-xs text-slate-500">Hide or show the homepage hero section for visitors.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHomepage({ ...homepage, heroEnabled: !(homepage.heroEnabled ?? true) })}
                    className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1.5"
                    aria-label={homepage.heroEnabled === false ? "Enable hero section" : "Disable hero section"}
                  >
                    {homepage.heroEnabled === false ? (
                      <>
                        <ToggleLeft className="size-8 text-slate-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Hidden</span>
                      </>
                    ) : (
                      <>
                        <ToggleRight className="size-8 text-emerald-500" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Visible</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    ["heroEyebrow", "Eyebrow"],
                    ["heroBadge", "Top Badge"],
                    ["heroPrimaryLabel", "Primary Button Label"],
                    ["heroPrimaryUrl", "Primary Button URL"],
                    ["heroSecondaryLabel", "Secondary Button Label"],
                    ["heroSecondaryUrl", "Secondary Button URL"],
                  ].map(([field, label]) => (
                    <div key={field}>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
                      <input
                        type="text"
                        value={homepage[field] || ""}
                        onChange={(e) => setHomepage({ ...homepage, [field]: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  ))}
                  {renderHomepageImageField("heroImage", "Hero Image URL")}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Hero Image Alt Text</label>
                    <input
                      type="text"
                      value={homepage.heroImageAlt || ""}
                      onChange={(e) => setHomepage({ ...homepage, heroImageAlt: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Hero Title</label>
                    <textarea
                      value={homepage.heroTitle || ""}
                      onChange={(e) => setHomepage({ ...homepage, heroTitle: e.target.value })}
                      rows={3}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">Use one line for each line of the headline.</p>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Hero Description</label>
                    <textarea
                      value={homepage.heroDescription || ""}
                      onChange={(e) => setHomepage({ ...homepage, heroDescription: e.target.value })}
                      rows={3}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Hero Right-Side Product</label>
                  <select
                    value={homepage.heroProductId || ""}
                    onChange={(e) => setHomepage({ ...homepage, heroProductId: e.target.value || null })}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                  >
                    <option value="">Automatically show latest product</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>{product.name} ({formatPrice(product.price)})</option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] text-slate-400">Leave automatic to use the newest active product. Select a product to override it.</p>
                </div>

                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Homepage Categories Section</h3>
                    <p className="mt-0.5 text-xs text-slate-500">Set the section copy and choose which categories appear below the hero.</p>
                  </div>
                  {renderSectionToggle("categoriesEnabled", "Categories Section", "Show or hide the homepage categories section for visitors.")}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      ["categoriesEyebrow", "Section Eyebrow"],
                      ["categoriesTitle", "Section Title"],
                      ["categoriesSubtitle", "Section Subtitle"],
                      ["categoriesActionLabel", "Action Button Label"],
                      ["categoriesActionUrl", "Action Button URL"],
                    ].map(([field, label]) => (
                      <div key={field} className={field === "categoriesSubtitle" ? "sm:col-span-2" : ""}>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
                        <input
                          type="text"
                          value={homepage[field] || ""}
                          onChange={(e) => setHomepage({ ...homepage, [field]: e.target.value })}
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Categories to Display</label>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {categories.map((category) => {
                        const selected = (homepage.selectedCategoryIds || []).map(Number).includes(Number(category.id));
                        return (
                          <label key={category.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-white">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => setHomepage({
                                ...homepage,
                                selectedCategoryIds: selected
                                  ? homepage.selectedCategoryIds.filter((id) => Number(id) !== Number(category.id))
                                  : [...(homepage.selectedCategoryIds || []), category.id],
                              })}
                              className="size-4 accent-slate-900"
                            />
                            <span>{category.name}</span>
                          </label>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">Leave all unchecked to show every active category. More than four selected categories become a carousel.</p>
                  </div>

                  <div className="space-y-4 border-t border-slate-100 pt-5">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Trending Products Section</h3>
                      <p className="mt-0.5 text-xs text-slate-500">Choose automatic sales-based ranking or a manual product list.</p>
                    </div>
                    {renderSectionToggle("trendingEnabled", "Trending Products Section", "Show or hide the trending products section.")}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {[
                        ["trendingEyebrow", "Section Eyebrow"],
                        ["trendingTitle", "Section Title"],
                        ["trendingSubtitle", "Section Subtitle"],
                        ["trendingActionLabel", "Action Button Label"],
                        ["trendingActionUrl", "Action Button URL"],
                      ].map(([field, label]) => (
                        <div key={field}>
                          <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
                          <input
                            type="text"
                            value={homepage[field] || ""}
                            onChange={(e) => setHomepage({ ...homepage, [field]: e.target.value })}
                            className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Trending Source</label>
                      <select
                        value={homepage.trendingMode || "automatic"}
                        onChange={(e) => setHomepage({ ...homepage, trendingMode: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      >
                        <option value="automatic">Automatic: most purchased products</option>
                        <option value="manual">Manual: choose products below</option>
                      </select>
                    </div>
                    {homepage.trendingMode === "manual" && (
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Manual Trending Products</label>
                        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {products.map((product) => {
                            const selected = (homepage.trendingProductIds || []).map(Number).includes(Number(product.id));
                            return (
                              <label key={product.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-white">
                                <input
                                  type="checkbox"
                                  checked={selected}
                                  onChange={() => setHomepage({
                                    ...homepage,
                                    trendingProductIds: selected
                                      ? homepage.trendingProductIds.filter((id) => Number(id) !== Number(product.id))
                                      : [...(homepage.trendingProductIds || []), product.id],
                                  })}
                                  className="size-4 accent-slate-900"
                                />
                                <span className="truncate">{product.name}</span>
                              </label>
                            );
                          })}
                        </div>
                        <p className="mt-2 text-[11px] text-slate-400">Select up to 8 products. They appear in the order selected.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Flash Sale Section</h3>
                    <p className="mt-0.5 text-xs text-slate-500">Control the campaign content, background, and countdown duration.</p>
                  </div>
                  {renderSectionToggle("flashSaleEnabled", "Flash Sale Section", "Show or hide the flash sale section.")}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      ["flashSaleEyebrow", "Sale Eyebrow"],
                      ["flashSaleActionLabel", "Button Label"],
                      ["flashSaleActionUrl", "Button URL"],
                      ["flashSaleDurationHours", "Countdown Hours"],
                    ].map(([field, label]) => (
                      <div key={field}>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
                        <input
                          type={field === "flashSaleDurationHours" ? "number" : "text"}
                          min={1}
                          value={homepage[field] ?? ""}
                          onChange={(e) => setHomepage({ ...homepage, [field]: field === "flashSaleDurationHours" ? Number(e.target.value) : e.target.value })}
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                    ))}
                    {renderHomepageImageField("flashSaleImage", "Background Image URL")}
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Sale Title</label>
                      <textarea
                        value={homepage.flashSaleTitle || ""}
                        onChange={(e) => setHomepage({ ...homepage, flashSaleTitle: e.target.value })}
                        rows={2}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Sale Description</label>
                      <textarea
                        value={homepage.flashSaleDescription || ""}
                        onChange={(e) => setHomepage({ ...homepage, flashSaleDescription: e.target.value })}
                        rows={3}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Best Sellers Section</h3>
                    <p className="mt-0.5 text-xs text-slate-500">Configure the section copy and the category tabs shown on the homepage.</p>
                  </div>
                  {renderSectionToggle("bestSellerEnabled", "Best Sellers Section", "Show or hide the best sellers section.")}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      ["bestSellerEyebrow", "Section Eyebrow"],
                      ["bestSellerTitle", "Section Title"],
                      ["bestSellerSubtitle", "Section Subtitle"],
                    ].map(([field, label]) => (
                      <div key={field} className={field === "bestSellerSubtitle" ? "sm:col-span-2" : ""}>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
                        <input
                          type="text"
                          value={homepage[field] || ""}
                          onChange={(e) => setHomepage({ ...homepage, [field]: e.target.value })}
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Category Tabs</label>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {categories.map((category) => {
                        const selected = (homepage.bestSellerCategoryIds || []).map(Number).includes(Number(category.id));
                        return (
                          <label key={category.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-white">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => setHomepage({
                                ...homepage,
                                bestSellerCategoryIds: selected
                                  ? homepage.bestSellerCategoryIds.filter((id) => Number(id) !== Number(category.id))
                                  : [...(homepage.bestSellerCategoryIds || []), category.id],
                              })}
                              className="size-4 accent-slate-900"
                            />
                            <span>{category.name}</span>
                          </label>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">Selected categories become tabs. Leave all unchecked to show all active category tabs.</p>
                  </div>
                </div>

                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Editorial Section</h3>
                    <p className="mt-0.5 text-xs text-slate-500">Manage the editorial story, image, statistics, and link.</p>
                  </div>
                  {renderSectionToggle("editorialEnabled", "Editorial Section", "Show or hide the editorial section.")}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      ["editorialEyebrow", "Eyebrow"],
                      ["editorialActionLabel", "Link Label"],
                      ["editorialActionUrl", "Link URL"],
                      ["editorialStat1Value", "Stat 1 Value"],
                      ["editorialStat1Label", "Stat 1 Label"],
                      ["editorialStat2Value", "Stat 2 Value"],
                      ["editorialStat2Label", "Stat 2 Label"],
                      ["editorialStat3Value", "Stat 3 Value"],
                      ["editorialStat3Label", "Stat 3 Label"],
                    ].map(([field, label]) => (
                      <div key={field}>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
                        <input
                          type="text"
                          value={homepage[field] || ""}
                          onChange={(e) => setHomepage({ ...homepage, [field]: e.target.value })}
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                    ))}
                    {renderHomepageImageField("editorialImage", "Image URL")}
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Image Alt Text</label>
                      <input
                        type="text"
                        value={homepage.editorialImageAlt || ""}
                        onChange={(e) => setHomepage({ ...homepage, editorialImageAlt: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Title</label>
                      <textarea
                        value={homepage.editorialTitle || ""}
                        onChange={(e) => setHomepage({ ...homepage, editorialTitle: e.target.value })}
                        rows={2}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Description</label>
                      <textarea
                        value={homepage.editorialDescription || ""}
                        onChange={(e) => setHomepage({ ...homepage, editorialDescription: e.target.value })}
                        rows={3}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Reviews Section</h3>
                      <p className="mt-0.5 text-xs text-slate-500">Show original customer reviews or manage homepage reviews manually.</p>
                    </div>
                    {renderSectionToggle("reviewsEnabled", "Reviews Section", "Show or hide the reviews section.")}
                    <button
                      type="button"
                      onClick={() => setHomepage({
                        ...homepage,
                        reviewsMode: "manual",
                        manualReviews: [...(homepage.manualReviews || []), { id: Date.now(), quote: "", name: "", role: "Verified Customer" }],
                      })}
                      className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Plus className="size-3.5" /> Add Review
                    </button>
                  </div>
                  <select
                    value={homepage.reviewsMode || "original"}
                    onChange={(e) => setHomepage({ ...homepage, reviewsMode: e.target.value })}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                  >
                    <option value="original">Original Reviews: approved customer reviews</option>
                    <option value="manual">Manual Reviews: use reviews created below</option>
                  </select>
                  {homepage.reviewsMode === "manual" && (
                    <div className="space-y-3">
                      {(homepage.manualReviews || []).map((review, index) => (
                        <div key={review.id || index} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700">Review {index + 1}</span>
                            <button
                              type="button"
                              onClick={() => setHomepage({ ...homepage, manualReviews: homepage.manualReviews.filter((item) => item.id !== review.id) })}
                              className="grid size-7 place-items-center rounded-lg text-red-500 hover:bg-red-50"
                              title="Delete review"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {[['name', 'Reviewer Name'], ['role', 'Reviewer Role']].map(([field, label]) => (
                              <div key={field}>
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</label>
                                <input
                                  value={review[field] || ""}
                                  onChange={(e) => setHomepage({ ...homepage, manualReviews: homepage.manualReviews.map((item) => item.id === review.id ? { ...item, [field]: e.target.value } : item) })}
                                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-slate-900 focus:outline-none"
                                />
                              </div>
                            ))}
                            <div className="sm:col-span-2">
                              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Review Text</label>
                              <textarea
                                value={review.quote || ""}
                                onChange={(e) => setHomepage({ ...homepage, manualReviews: homepage.manualReviews.map((item) => item.id === review.id ? { ...item, quote: e.target.value } : item) })}
                                rows={3}
                                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-slate-900 focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                      {homepage.manualReviews?.length === 0 && <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-400">No manual reviews yet. Click Add Review.</p>}
                    </div>
                  )}
                </div>

                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Benefits Section</h3>
                    <p className="mt-0.5 text-xs text-slate-500">Show or hide the homepage benefits strip.</p>
                  </div>
                  {renderSectionToggle("benefitsEnabled", "Benefits Section", "Show or hide the benefits section.")}
                </div>

                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Newsletter Section</h3>
                    <p className="mt-0.5 text-xs text-slate-500">Customize the subscription call-to-action shown on the homepage.</p>
                  </div>
                  {renderSectionToggle("newsletterEnabled", "Newsletter Section", "Show or hide the newsletter section.")}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[["newsletterEyebrow", "Eyebrow"], ["newsletterPlaceholder", "Email Placeholder"], ["newsletterButtonLabel", "Button Label"], ["newsletterTitle", "Title"]].map(([field, label]) => (
                      <div key={field}>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
                        <input value={homepage[field] || ""} onChange={(e) => setHomepage({ ...homepage, [field]: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none" />
                      </div>
                    ))}
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Description</label>
                      <textarea value={homepage.newsletterDescription || ""} onChange={(e) => setHomepage({ ...homepage, newsletterDescription: e.target.value })} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-900 focus:bg-white focus:outline-none" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Social Gallery Section</h3>
                    <p className="mt-0.5 text-xs text-slate-500">Upload gallery images and set the section heading. Click any image on the storefront for a large preview.</p>
                  </div>
                  {renderSectionToggle("socialGalleryEnabled", "Social Gallery Section", "Show or hide the social gallery section.")}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[["socialEyebrow", "Eyebrow"], ["socialTitle", "Title"]].map(([field, label]) => (
                      <div key={field}>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
                        <input value={homepage[field] || ""} onChange={(e) => setHomepage({ ...homepage, [field]: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none" />
                      </div>
                    ))}
                  </div>
                  <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs font-bold text-slate-600 hover:bg-white">
                    <Upload className="size-4" /> Upload Gallery Image
                    <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const formData = new FormData(); formData.append("image", file); formData.append("folder", "homepage");
                      try {
                        const response = await fetch("/admin/api/upload", { method: "POST", headers: { "X-CSRF-TOKEN": csrfToken() }, body: formData });
                        const data = await response.json();
                        if (!response.ok || !data.url) throw new Error("Upload failed");
                        setHomepage({ ...homepage, socialGalleryImages: [...(homepage.socialGalleryImages || []), { url: data.url, alt: file.name.replace(/\.[^/.]+$/, "") }] });
                        toast.success("Gallery image uploaded.");
                      } catch { toast.error("Gallery image upload failed."); }
                    }} />
                  </label>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {(homepage.socialGalleryImages || []).map((image, index) => (
                      <div key={`${image.url}-${index}`} className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                        <img src={image.url} alt={image.alt || "Gallery preview"} className="aspect-square w-full object-cover" />
                        <input value={image.alt || ""} onChange={(e) => setHomepage({ ...homepage, socialGalleryImages: homepage.socialGalleryImages.map((item, itemIndex) => itemIndex === index ? { ...item, alt: e.target.value } : item) })} placeholder="Alt text" className="h-8 w-full border-t border-slate-200 bg-white px-2 text-[10px] outline-none" />
                        <button type="button" onClick={() => setHomepage({ ...homepage, socialGalleryImages: homepage.socialGalleryImages.filter((_, itemIndex) => itemIndex !== index) })} className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-red-600 text-white" title="Remove image"><X className="size-3.5" /></button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ============ 2. PROMO CODES & COUPONS ============ */}
          {activeTab === "coupons" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Promotional Codes & Discounts</h2>
                    <p className="text-xs text-slate-500">Manage campaign coupon codes, percentage discounts, minimum spends, and usage thresholds.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setEditingCoupon(null); setCouponForm(EMPTY_COUPON); setCouponModalOpen(true); }}
                    className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Plus className="size-4" />
                    <span>Create Discount Code</span>
                  </button>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={couponSearch}
                    onChange={(e) => setCouponSearch(e.target.value)}
                    placeholder="Search promo codes (e.g. WELCOME10, SUMMER20)..."
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-xs placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Coupons Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-100">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="p-4">Code</th>
                        <th className="p-4">Discount Value</th>
                        <th className="p-4">Condition</th>
                        <th className="p-4">Usage</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                      {filteredCoupons.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-400">
                            No coupon codes configured yet. Click &quot;Create Discount Code&quot; to launch your first promotion.
                          </td>
                        </tr>
                      ) : (
                        filteredCoupons.map((coupon) => (
                          <tr key={coupon.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <code className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono font-bold text-slate-900 border border-slate-200">
                                  {coupon.code}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => { navigator.clipboard.writeText(coupon.code); toast.success(`Copied ${coupon.code}`); }}
                                  title="Copy Code"
                                  className="grid size-6 place-items-center rounded-md hover:bg-slate-200 text-slate-400"
                                >
                                  <Copy className="size-3" />
                                </button>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="font-extrabold text-slate-900">
                                {coupon.discount_type === "percentage" ? `${coupon.value}% OFF` : `$${coupon.value} OFF`}
                              </span>
                            </td>
                            <td className="p-4 text-slate-500">
                              {coupon.min_spend ? `Min Spend: $${coupon.min_spend}` : "No Minimum"}
                            </td>
                            <td className="p-4">
                              <span className="font-bold text-slate-900">{coupon.used_count || 0}</span>
                              <span className="text-slate-400"> / {coupon.usage_limit || "∞"} used</span>
                            </td>
                            <td className="p-4">
                              <button
                                type="button"
                                onClick={() => handleToggleCoupon(coupon)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-colors cursor-pointer",
                                  coupon.is_active ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-slate-100 text-slate-500 border border-slate-200"
                                )}
                              >
                                <span className={cn("size-1.5 rounded-full", coupon.is_active ? "bg-emerald-500" : "bg-slate-400")} />
                                {coupon.is_active ? "Active" : "Disabled"}
                              </button>
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditCoupon(coupon)}
                                  className="grid size-7 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100"
                                >
                                  <Edit2 className="size-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteCouponId(coupon.id)}
                                  className="grid size-7 place-items-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50"
                                >
                                  <Trash2 className="size-3" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============ 3. SEO & SOCIAL ============ */}
          {activeTab === "seo" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">SEO & Metadata Configuration</h2>
                    <p className="text-xs text-slate-500">Configure global metadata, search engine indexing, and social preview cards.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveSettings("seo", seo)}
                    disabled={savingGroup === "seo" || ogImageUploading}
                    className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Save className="size-3.5" />
                    <span>{savingGroup === "seo" ? "Saving..." : "Save SEO"}</span>
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Meta Title Tag</label>
                    <input
                      type="text"
                      value={seo.metaTitle}
                      onChange={(e) => setSeo({ ...seo, metaTitle: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Meta Description</label>
                    <textarea
                      rows={3}
                      value={seo.metaDescription}
                      onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Meta Keywords</label>
                    <input
                      type="text"
                      value={seo.metaKeywords}
                      onChange={(e) => setSeo({ ...seo, metaKeywords: e.target.value })}
                      placeholder="luxury essentials, cashmere knitwear, studio headphones..."
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                    <p className="mt-1 text-xs text-slate-400">Comma-separated keywords for search engine optimization (max 160 characters).</p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Open Graph Title</label>
                      <input
                        type="text"
                        value={seo.ogTitle || ""}
                        onChange={(e) => setSeo({ ...seo, ogTitle: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Open Graph Description</label>
                      <input
                        type="text"
                        value={seo.ogDescription || ""}
                        onChange={(e) => setSeo({ ...seo, ogDescription: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Social Preview Image</label>
                        <p className="mt-1 text-[11px] text-slate-500">Upload one image; it is optimized and fitted without cropping for each platform.</p>
                      </div>
                      <label className={cn(
                        "flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white hover:bg-slate-800",
                        ogImageUploading && "pointer-events-none opacity-50"
                      )}>
                        {ogImageUploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
                        <span>{ogImageUploading ? "Generating..." : "Upload Image"}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          disabled={ogImageUploading}
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) handleOgImageUpload(file);
                            event.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                    {seo.ogImage ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Facebook · LinkedIn · WhatsApp · Discord · 1200 × 630</p>
                          <img src={seo.ogImage} alt="Social preview for Open Graph platforms" className="aspect-[1200/630] w-full rounded-xl border border-slate-200 bg-white object-contain" />
                        </div>
                        {seo.twitterImage && (
                          <div className="space-y-1.5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">X · 1200 × 600</p>
                            <img src={seo.twitterImage} alt="X social preview" className="aspect-[2/1] w-full rounded-xl border border-slate-200 bg-white object-contain" />
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">No custom social image uploaded. The store logo or default image will be used.</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Google Analytics Measurement ID</label>
                      <input
                        type="text"
                        value={seo.googleAnalyticsId || ""}
                        onChange={(e) => setSeo({ ...seo, googleAnalyticsId: e.target.value })}
                        placeholder="G-XXXXXXXXXX"
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Facebook Pixel ID</label>
                      <input
                        type="text"
                        value={seo.facebookPixelId || ""}
                        onChange={(e) => setSeo({ ...seo, facebookPixelId: e.target.value })}
                        placeholder="123456789012345"
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">robots.txt Content</label>
                    <textarea
                      rows={6}
                      value={seo.robotsTxt || ""}
                      onChange={(e) => setSeo({ ...seo, robotsTxt: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ SECURITY & SPAM ============ */}
          {activeTab === "security" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">reCAPTCHA v2 Protection</h2>
                    <p className="text-xs text-slate-500">Protect login, registration, checkout, and contact forms from automated spam.</p>
                  </div>
                  <button type="button" onClick={() => setSecurity({ ...security, recaptchaEnabled: !security.recaptchaEnabled })} className="flex items-center gap-2 text-xs font-bold">
                    {security.recaptchaEnabled ? <ToggleRight className="size-8 text-emerald-500" /> : <ToggleLeft className="size-8 text-slate-400" />}
                    {security.recaptchaEnabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                  Create a <strong>reCAPTCHA v2 &quot;I&apos;m not a robot&quot; Checkbox</strong> key in Google reCAPTCHA Admin. Save the site key and secret key here; do not add them to the frontend or `.env`.
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Site Key</label>
                    <input value={security.recaptchaSiteKey || ""} onChange={(event) => setSecurity({ ...security, recaptchaSiteKey: event.target.value })} placeholder="6Lc..." className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Secret Key</label>
                    <input type="password" value={security.recaptchaSecretKey || ""} onChange={(event) => setSecurity({ ...security, recaptchaSecretKey: event.target.value })} placeholder="Secret key" className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none" />
                    <p className="mt-1 text-[10px] text-slate-400">Leave blank to keep the saved secret.</p>
                  </div>
                </div>
                <button type="button" onClick={() => handleSaveSettings("security", security)} disabled={savingGroup === "security"} className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"><Save className="size-3.5" />{savingGroup === "security" ? "Saving..." : "Save Security Settings"}</button>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Google Sign In & Sign Up</h2>
                    <p className="text-xs text-slate-500">Allow customers and existing admins to authenticate with Google OAuth.</p>
                  </div>
                  <button type="button" onClick={() => setSecurity({ ...security, googleEnabled: !security.googleEnabled })} className="flex items-center gap-2 text-xs font-bold">
                    {security.googleEnabled ? <ToggleRight className="size-8 text-emerald-500" /> : <ToggleLeft className="size-8 text-slate-400" />}
                    {security.googleEnabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
                <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs leading-5 text-sky-800">
                  Create a Google OAuth Web Application and add this callback URL to Authorized redirect URIs: <strong>{window.location.origin}/auth/google/callback</strong>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Google Client ID</label>
                    <input value={security.googleClientId || ""} onChange={(event) => setSecurity({ ...security, googleClientId: event.target.value })} placeholder="...apps.googleusercontent.com" className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Google Client Secret</label>
                    <input type="password" value={security.googleClientSecret || ""} onChange={(event) => setSecurity({ ...security, googleClientSecret: event.target.value })} placeholder="GOCSPX-..." className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none" />
                    <p className="mt-1 text-[10px] text-slate-400">Leave blank to keep the saved secret.</p>
                  </div>
                </div>
                <button type="button" onClick={() => handleSaveSettings("security", security)} disabled={savingGroup === "security"} className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"><Save className="size-3.5" />{savingGroup === "security" ? "Saving..." : "Save Google Settings"}</button>
              </div>
            </div>
          )}

          {/* ============ 4. MAIL & SMTP ============ */}
          {activeTab === "smtp" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Transactional Email & SMTP</h2>
                    <p className="text-xs text-slate-500">Configure outbound email delivery for receipts, notifications, and passwords.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveSettings("smtp", smtp)}
                    disabled={savingGroup === "smtp"}
                    className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Save className="size-3.5" />
                    <span>{savingGroup === "smtp" ? "Saving..." : "Save SMTP"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Mail Driver</label>
                    <select
                      value={smtp.driver || "SMTP"}
                      onChange={(e) => setSmtp({ ...smtp, driver: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    >
                      {MAIL_DRIVERS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Encryption</label>
                    <select
                      value={smtp.encryption || "TLS (Port 587)"}
                      onChange={(e) => setSmtp({ ...smtp, encryption: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    >
                      {SMTP_ENCRYPTIONS.map((enc) => (
                        <option key={enc} value={enc}>{enc}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">SMTP Host</label>
                    <input
                      type="text"
                      value={smtp.host}
                      onChange={(e) => setSmtp({ ...smtp, host: e.target.value })}
                      placeholder="smtp.mailtrap.io"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">SMTP Port</label>
                    <input
                      type="text"
                      value={smtp.port}
                      onChange={(e) => setSmtp({ ...smtp, port: e.target.value })}
                      placeholder="587"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">SMTP Username</label>
                    <input
                      type="text"
                      value={smtp.username || ""}
                      onChange={(e) => setSmtp({ ...smtp, username: e.target.value })}
                      placeholder="smtp_user"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">SMTP Password</label>
                    <div className="relative mt-1">
                      <input
                        type={smtpPasswordVisible ? "text" : "password"}
                        value={smtp.password || ""}
                        onChange={(e) => setSmtp({ ...smtp, password: e.target.value })}
                        placeholder="••••••••••••"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 pr-10 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setSmtpPasswordVisible(!smtpPasswordVisible)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {smtpPasswordVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Sender From Name</label>
                    <input
                      type="text"
                      value={smtp.fromName}
                      onChange={(e) => setSmtp({ ...smtp, fromName: e.target.value })}
                      placeholder={general.storeName || "Store"}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Sender From Email</label>
                    <input
                      type="email"
                      value={smtp.fromEmail}
                      onChange={(e) => setSmtp({ ...smtp, fromEmail: e.target.value })}
                      placeholder={general.supportEmail || "noreply@example.com"}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ 5. PAYMENTS ============ */}
          {activeTab === "payments" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Payment Gateway Configuration</h2>
                    <p className="text-xs text-slate-500">Connect Stripe, PayPal, and Cash on Delivery gateways.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveSettings("payments", payments)}
                    disabled={savingGroup === "payments"}
                    className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Save className="size-3.5" />
                    <span>{savingGroup === "payments" ? "Saving..." : "Save Gateways"}</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Test Mode Banner */}
                  <div className={cn(
                    "flex items-center justify-between rounded-2xl border p-4",
                    payments.testMode ? "bg-amber-50 border-amber-200" : "bg-slate-50 border-slate-200"
                  )}>
                    <div>
                      <p className="font-bold text-xs text-slate-900">Test / Sandbox Mode</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {payments.testMode ? "⚠ Test mode is ON — no real charges will be made." : "Live mode — real charges are processed."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPayments({ ...payments, testMode: !payments.testMode })}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      {payments.testMode
                        ? <ToggleRight className="size-8 text-amber-500" />
                        : <ToggleLeft className="size-8 text-slate-400" />}
                      <span className={cn("text-xs font-bold", payments.testMode ? "text-amber-600" : "text-slate-400")}>
                        {payments.testMode ? "ON" : "OFF"}
                      </span>
                    </button>
                  </div>

                  {/* Stripe */}
                  <div className={cn(
                    "rounded-2xl border p-5 space-y-3 transition-colors",
                    payments.stripeEnabled ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50/70 opacity-75"
                  )}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 flex items-center gap-2">
                        <CreditCard className="size-4 text-slate-700" /> Stripe Credit / Debit Card Processing
                      </span>
                      <button
                        type="button"
                        onClick={() => setPayments({ ...payments, stripeEnabled: !payments.stripeEnabled })}
                        className="flex items-center gap-1.5 cursor-pointer"
                      >
                        {payments.stripeEnabled
                          ? <ToggleRight className="size-7 text-emerald-500" />
                          : <ToggleLeft className="size-7 text-slate-400" />}
                        <span className={cn("text-[11px] font-bold", payments.stripeEnabled ? "text-emerald-600" : "text-slate-400")}>
                          {payments.stripeEnabled ? "Enabled" : "Disabled"}
                        </span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Stripe Publishable Key</label>
                        <input
                          type="text"
                          value={payments.stripePublishable}
                          onChange={(e) => setPayments({ ...payments, stripePublishable: e.target.value })}
                          placeholder="pk_test_..."
                          className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Stripe Secret Key</label>
                        <div className="relative mt-1">
                          <input
                            type={stripeSecretVisible ? "text" : "password"}
                            value={payments.stripeSecret}
                            onChange={(e) => setPayments({ ...payments, stripeSecret: e.target.value })}
                            placeholder="sk_test_..."
                            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 pr-9 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setStripeSecretVisible(!stripeSecretVisible)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            {stripeSecretVisible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PayPal */}
                  <div className={cn(
                    "rounded-2xl border p-5 space-y-3 transition-colors",
                    payments.paypalEnabled ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50/70 opacity-75"
                  )}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 flex items-center gap-2">
                        <DollarSign className="size-4 text-blue-600" /> PayPal Express Checkout
                      </span>
                      <button
                        type="button"
                        onClick={() => setPayments({ ...payments, paypalEnabled: !payments.paypalEnabled })}
                        className="flex items-center gap-1.5 cursor-pointer"
                      >
                        {payments.paypalEnabled
                          ? <ToggleRight className="size-7 text-emerald-500" />
                          : <ToggleLeft className="size-7 text-slate-400" />}
                        <span className={cn("text-[11px] font-bold", payments.paypalEnabled ? "text-emerald-600" : "text-slate-400")}>
                          {payments.paypalEnabled ? "Enabled" : "Disabled"}
                        </span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase">PayPal Client ID</label>
                        <input
                          type="text"
                          value={payments.paypalClientId}
                          onChange={(e) => setPayments({ ...payments, paypalClientId: e.target.value })}
                          placeholder="AYour_Client_ID..."
                          className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase">PayPal Secret</label>
                        <div className="relative mt-1">
                          <input
                            type={paypalSecretVisible ? "text" : "password"}
                            value={payments.paypalSecret}
                            onChange={(e) => setPayments({ ...payments, paypalSecret: e.target.value })}
                            placeholder="EYour_Secret..."
                            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 pr-9 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setPaypalSecretVisible(!paypalSecretVisible)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            {paypalSecretVisible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Cash on Delivery */}
                  <div className={cn(
                    "rounded-2xl border p-5 flex items-center justify-between",
                    payments.codEnabled ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50"
                  )}>
                    <div>
                      <p className="font-bold text-xs text-slate-900">Cash on Delivery (COD)</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Allow customers to pay when the order is delivered.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPayments({ ...payments, codEnabled: !payments.codEnabled })}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      {payments.codEnabled
                        ? <ToggleRight className="size-8 text-emerald-500" />
                        : <ToggleLeft className="size-8 text-slate-400" />}
                      <span className={cn("text-xs font-bold", payments.codEnabled ? "text-emerald-600" : "text-slate-400")}>
                        {payments.codEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </button>
                  </div>

                  {/* Direct Bank Transfer */}
                  <div className={cn(
                    "rounded-2xl border p-5 space-y-4 transition-colors",
                    payments.bankTransferEnabled ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50/70 opacity-75"
                  )}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 flex items-center gap-2">
                        <Landmark className="size-4 text-emerald-600" /> Direct Bank Transfer / Wire
                      </span>
                      <button
                        type="button"
                        onClick={() => setPayments({ ...payments, bankTransferEnabled: !payments.bankTransferEnabled })}
                        className="flex items-center gap-1.5 cursor-pointer"
                      >
                        {payments.bankTransferEnabled
                          ? <ToggleRight className="size-7 text-emerald-500" />
                          : <ToggleLeft className="size-7 text-slate-400" />}
                        <span className={cn("text-[11px] font-bold", payments.bankTransferEnabled ? "text-emerald-600" : "text-slate-400")}>
                          {payments.bankTransferEnabled ? "Enabled" : "Disabled"}
                        </span>
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-500">
                      Customers will see these bank details and payment instructions at checkout, with an option to upload their payment receipt or transfer slip.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Bank Name</label>
                        <input
                          type="text"
                          value={payments.bankName || ""}
                          onChange={(e) => setPayments({ ...payments, bankName: e.target.value })}
                          placeholder="e.g. Standard Chartered / Meezan Bank / Chase"
                          className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Account Title / Beneficiary</label>
                        <input
                          type="text"
                          value={payments.bankAccountTitle || ""}
                          onChange={(e) => setPayments({ ...payments, bankAccountTitle: e.target.value })}
                          placeholder={`e.g. ${general.storeName || "Store"}`}
                          className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Account Number / IBAN</label>
                        <input
                          type="text"
                          value={payments.bankAccountNumber || ""}
                          onChange={(e) => setPayments({ ...payments, bankAccountNumber: e.target.value })}
                          placeholder="e.g. PK36SCBL0000001123456701"
                          className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 uppercase">SWIFT / Branch Code (Optional)</label>
                        <input
                          type="text"
                          value={payments.bankSwift || ""}
                          onChange={(e) => setPayments({ ...payments, bankSwift: e.target.value })}
                          placeholder="e.g. SCBLPKKX or Branch 0142"
                          className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-500 uppercase">Customer Instructions (Shown at Checkout)</label>
                      <textarea
                        rows={3}
                        value={payments.bankInstructions || ""}
                        onChange={(e) => setPayments({ ...payments, bankInstructions: e.target.value })}
                        placeholder="Instructions for the customer on where and how to send funds, reference numbers to include, etc."
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}


          {/* ============ REALTIME NOTIFICATIONS ============ */}
          {activeTab === "pusher" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8 shadow-xs space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Mobile Push Notifications</h2>
                  <p className="mt-1 text-xs text-slate-600">Enable browser notifications on this admin device for new registrations and orders.</p>
                </div>
                <button type="button" onClick={enableAdminPush} disabled={pushStatus === "working"} className="flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50">
                  <Bell className="size-4" />
                  {pushStatus === "working" ? "Enabling..." : pushStatus === "enabled" ? "Notifications Enabled" : "Enable Mobile Notifications"}
                </button>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Realtime Admin Notifications</h2>
                    <p className="text-xs text-slate-500">Connect Pusher so new orders and stock alerts arrive without refreshing.</p>
                  </div>
                  <button type="button" onClick={() => setPusher({ ...pusher, enabled: !pusher.enabled })} className="flex items-center gap-2 text-xs font-bold">
                    {pusher.enabled ? <ToggleRight className="size-8 text-emerald-500" /> : <ToggleLeft className="size-8 text-slate-400" />}
                    {pusher.enabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[["key", "App Key"], ["app_id", "App ID"], ["cluster", "Cluster"]].map(([field, label]) => (
                    <div key={field}>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
                      <input value={pusher[field] || ""} onChange={(e) => setPusher({ ...pusher, [field]: e.target.value })} placeholder={field === "cluster" ? "mt1" : "Pusher value"} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none" />
                    </div>
                  ))}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">App Secret</label>
                    <input type="password" value={pusher.secret || ""} onChange={(e) => setPusher({ ...pusher, secret: e.target.value })} placeholder="Pusher secret" className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs focus:border-slate-900 focus:bg-white focus:outline-none" />
                  </div>
                </div>
                <button type="button" onClick={() => handleSaveSettings("pusher", pusher)} disabled={savingGroup === "pusher"} className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"><Save className="size-3.5" />{savingGroup === "pusher" ? "Saving..." : "Save Pusher Settings"}</button>
              </div>
            </div>
          )}

          {/* ============ 6. SHIPPING & TAXES ============ */}
          {activeTab === "shipping" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Shipping Rates & Tax Calculation</h2>
                    <p className="text-xs text-slate-500">Configure logistics tiers, free delivery thresholds, and VAT/Sales tax rates.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveSettings("shipping", shipping)}
                    disabled={savingGroup === "shipping"}
                    className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Save className="size-3.5" />
                    <span>{savingGroup === "shipping" ? "Saving..." : "Save Shipping"}</span>
                  </button>
                </div>

                <div className="space-y-3 border-t border-slate-100 pt-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Shipping Carriers</h3>
                    <p className="mt-1 text-[11px] text-slate-500">Manage the courier options shown when dispatching an order.</p>
                  </div>
                  <div className="space-y-2">
                    {(Array.isArray(shipping.carriers) ? shipping.carriers : DEFAULT_CARRIERS).map((carrier) => (
                      <div key={carrier} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                        {editingCarrier === carrier ? (
                          <input
                            autoFocus
                            value={carrierInput}
                            onChange={(event) => setCarrierInput(event.target.value)}
                            onKeyDown={(event) => event.key === "Enter" && saveCarrier()}
                            aria-label="Carrier name"
                            className="h-8 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs focus:border-slate-900 focus:outline-none"
                          />
                        ) : (
                          <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-800">{carrier}</span>
                        )}
                        <div className="flex shrink-0 items-center gap-1.5">
                          {editingCarrier === carrier ? (
                            <>
                              <button type="button" onClick={saveCarrier} disabled={savingGroup === "shipping"} className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-[10px] font-bold text-white disabled:opacity-50">Save</button>
                              <button type="button" onClick={() => { setEditingCarrier(null); setCarrierInput(""); }} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-600">Cancel</button>
                            </>
                          ) : (
                            <>
                              <button type="button" onClick={() => { setEditingCarrier(carrier); setCarrierInput(carrier); }} aria-label={`Edit ${carrier}`} className="grid size-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900"><Edit2 className="size-3.5" /></button>
                              <button type="button" onClick={() => deleteCarrier(carrier)} disabled={savingGroup === "shipping"} aria-label={`Delete ${carrier}`} className="grid size-8 place-items-center rounded-lg border border-red-100 bg-white text-red-500 hover:bg-red-50 disabled:opacity-50"><Trash2 className="size-3.5" /></button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                    {(Array.isArray(shipping.carriers) ? shipping.carriers : DEFAULT_CARRIERS).length === 0 && (
                      <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">No carriers configured yet.</p>
                    )}
                  </div>
                  {editingCarrier === null && (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        value={carrierInput}
                        onChange={(event) => setCarrierInput(event.target.value)}
                        onKeyDown={(event) => event.key === "Enter" && saveCarrier()}
                        placeholder="e.g. TCS Express"
                        aria-label="New carrier name"
                        className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-slate-900 focus:outline-none"
                      />
                      <button type="button" onClick={saveCarrier} disabled={savingGroup === "shipping"} className="flex h-9 items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 text-[11px] font-bold text-white hover:bg-slate-800 disabled:opacity-50">
                        <Plus className="size-3.5" /> Add Carrier
                      </button>
                    </div>
                  )}
                </div>

                {/* Free Shipping Progress Bar & Threshold Configuration */}
                <div className={cn(
                  "rounded-2xl border p-5 space-y-4 transition-colors",
                  shipping.freeShippingThresholdEnabled ? "border-slate-200 bg-slate-50/60" : "border-slate-100 bg-slate-50/30 opacity-80"
                )}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                        <Sparkles className="size-4" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-900">Free Shipping Progress Bar & Unlock</h3>
                        <p className="text-[11px] text-slate-500">Display dynamic progress bar in shopping bag drawer and automatically grant free delivery when reached.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShipping({ ...shipping, freeShippingThresholdEnabled: !shipping.freeShippingThresholdEnabled })}
                      className="flex items-center gap-1.5 cursor-pointer"
                    >
                      {shipping.freeShippingThresholdEnabled
                        ? <ToggleRight className="size-7 text-emerald-500" />
                        : <ToggleLeft className="size-7 text-slate-400" />}
                      <span className={cn("text-[11px] font-bold", shipping.freeShippingThresholdEnabled ? "text-emerald-600" : "text-slate-400")}>
                        {shipping.freeShippingThresholdEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </button>
                  </div>

                  {shipping.freeShippingThresholdEnabled && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200/60">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 uppercase">
                          Free Shipping Minimum Order Amount
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={shipping.freeShippingThreshold ?? 100}
                            onChange={(e) => setShipping({ ...shipping, freeShippingThreshold: e.target.value })}
                            placeholder="e.g. 5000"
                            className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold focus:border-slate-900 focus:outline-none"
                          />
                        </div>
                        <p className="mt-1 text-[10px] text-slate-400">
                          Customers will see: "Add {formatPrice(Number(shipping.freeShippingThreshold || 0))} more to unlock Free Shipping".
                        </p>
                      </div>

                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs text-emerald-800 space-y-1">
                        <div className="flex items-center gap-1.5 font-bold">
                          <Sparkles className="size-3.5 text-emerald-600" />
                          <span>Live Shopping Bag Preview</span>
                        </div>
                        <p className="text-[11px] text-emerald-700 leading-relaxed">
                          When customer cart is empty, it displays: <br />
                          <strong>Add {formatPrice(Number(shipping.freeShippingThreshold || 0))} more to unlock Free Shipping (0%)</strong>
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Shipping Methods</h3>
                    <button
                      type="button"
                      onClick={() => setShippingMethodForm({ code: "", name: "", description: "", zones: "*", pricing_type: "flat_rate", price: 0, free_shipping_min: "", per_kg_rate: "", min_order: "", max_order: "", delivery_min_days: 3, delivery_max_days: 5, active: true, sort_order: shippingMethods.length + 1 })}
                      className="flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-3 text-[11px] font-bold text-white hover:bg-slate-800"
                    ><Plus className="size-3" /> Add Method</button>
                  </div>
                  {shippingMethods.map((method) => (
                    <div key={method.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2"><p className="font-bold text-xs text-slate-900">{method.name}</p><span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", method.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500")}>{method.active ? "Active" : "Paused"}</span></div>
                        <p className="mt-1 text-[11px] text-slate-500">{method.code} · {method.pricing_type.replace("_", " ")} · {method.delivery_min_days}–{method.delivery_max_days} days</p>
                      </div>
                      <div className="flex items-center gap-2"><span className="font-extrabold text-xs text-slate-900">{method.pricing_type === "free_threshold" ? `Free over ${formatPrice(method.free_shipping_min)}` : formatPrice(method.price)}</span><button type="button" onClick={() => toggleShippingMethod(method)} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600">{method.active ? "Pause" : "Enable"}</button><button type="button" onClick={() => setShippingMethodForm({ ...method, zones: (method.zones || ["*"]).join(",") })} className="grid size-7 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500"><Edit2 className="size-3" /></button><button type="button" onClick={() => deleteShippingMethod(method)} className="grid size-7 place-items-center rounded-lg border border-red-100 bg-white text-red-500"><Trash2 className="size-3" /></button></div>
                    </div>
                  ))}
                  {shippingMethods.length === 0 && <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">No shipping methods configured.</p>}
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Legacy Shipping Zones</h3>
                  {shipping.zones.map((zone) => (
                    <div key={zone.id} className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 bg-slate-50">
                      <div>
                        <p className="font-bold text-xs text-slate-900">{zone.name}</p>
                        <p className="text-[11px] text-slate-500">{zone.condition}</p>
                      </div>
                      <span className="font-extrabold text-xs text-slate-900">{zone.rate}</span>
                    </div>
                  ))}
                </div>

                {shippingMethodForm && (
                  <div className="border-t border-slate-100 pt-5 space-y-4">
                    <div className="flex items-center justify-between"><h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{shippingMethodForm.id ? "Edit Shipping Method" : "New Shipping Method"}</h3><button type="button" onClick={() => setShippingMethodForm(null)} className="text-xs font-bold text-slate-400">Cancel</button></div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[["code", "Code"], ["name", "Display Name"], ["description", "Description"], ["zones", "Countries (comma separated, use * for all)"]].map(([field, label]) => <div key={field} className={field === "description" || field === "zones" ? "sm:col-span-2" : ""}><label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</label><input value={shippingMethodForm[field] || ""} onChange={(e) => setShippingMethodForm({ ...shippingMethodForm, [field]: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none" /></div>)}
                      <div><label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Pricing Type</label><select value={shippingMethodForm.pricing_type} onChange={(e) => setShippingMethodForm({ ...shippingMethodForm, pricing_type: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs"><option value="flat_rate">Flat Rate</option><option value="free_threshold">Free Above Order Total</option><option value="weight_based">Weight Based</option></select></div>
                      <div><label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Base Price</label><input type="number" min="0" step="0.01" value={shippingMethodForm.price} onChange={(e) => setShippingMethodForm({ ...shippingMethodForm, price: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs" /></div>
                      <div><label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Free Above ($)</label><input type="number" min="0" value={shippingMethodForm.free_shipping_min || ""} onChange={(e) => setShippingMethodForm({ ...shippingMethodForm, free_shipping_min: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs" /></div>
                      <div><label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Per Kg Rate</label><input type="number" min="0" step="0.01" value={shippingMethodForm.per_kg_rate || ""} onChange={(e) => setShippingMethodForm({ ...shippingMethodForm, per_kg_rate: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs" /></div>
                      <div><label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Delivery Min Days</label><input type="number" min="0" value={shippingMethodForm.delivery_min_days} onChange={(e) => setShippingMethodForm({ ...shippingMethodForm, delivery_min_days: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs" /></div>
                      <div><label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Delivery Max Days</label><input type="number" min="0" value={shippingMethodForm.delivery_max_days} onChange={(e) => setShippingMethodForm({ ...shippingMethodForm, delivery_max_days: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs" /></div>
                    </div>
                    <button type="button" onClick={saveShippingMethod} className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800"><Save className="size-3.5" /> Save Method</button>
                  </div>
                )}

                <div className="border-t border-slate-100 pt-5 space-y-4">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Tax Configuration</h3>
                    <p className="mt-1 text-[11px] text-slate-500">This rate is applied to the discounted subtotal at checkout.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Tax Rate (%)</label>
                      <div className="relative mt-1">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          value={shipping.tax?.flatRate ?? ""}
                          onChange={(e) => setShipping({ ...shipping, tax: { ...(shipping.tax || {}), flatRate: e.target.value } })}
                          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 pr-8 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
                      </div>
                    </div>
                    <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(shipping.tax?.taxIncluded)}
                        onChange={(e) => setShipping({ ...shipping, tax: { ...(shipping.tax || {}), taxIncluded: e.target.checked } })}
                        className="size-4 rounded border-slate-300 accent-slate-900"
                      />
                      Prices already include tax
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ 7. STAFF ============ */}
          {activeTab === "staff" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">Staff Accounts & Access</h2>
                <div className="divide-y divide-slate-100">
                  {staff.map((s) => (
                    <div key={s.id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <div className="grid size-9 place-items-center rounded-xl bg-slate-900 text-white font-bold text-xs">{s.avatar}</div>
                        <div>
                          <p className="font-bold text-xs text-slate-900">{s.name}</p>
                          <p className="text-[11px] text-slate-500">{s.email} • {s.role}</p>
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400">{s.lastActive}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ============ COUPON CREATE / EDIT MODAL ============ */}
      {couponModalOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative z-10 w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : "Create Promotional Coupon"}
              </h3>
              <button
                type="button"
                onClick={() => setCouponModalOpen(false)}
                className="grid size-8 place-items-center rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Coupon Code *</label>
                <input
                  type="text"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. VIP30, FLASH25"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono font-bold text-xs uppercase focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Discount Type</label>
                  <select
                    value={couponForm.discount_type}
                    onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Value *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={couponForm.value}
                    onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                    placeholder={couponForm.discount_type === "percentage" ? "e.g. 20" : "e.g. 15.00"}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Min Spend ($)</label>
                  <input
                    type="number"
                    value={couponForm.min_spend}
                    onChange={(e) => setCouponForm({ ...couponForm, min_spend: e.target.value })}
                    placeholder="e.g. 100"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Usage Limit</label>
                  <input
                    type="number"
                    value={couponForm.usage_limit}
                    onChange={(e) => setCouponForm({ ...couponForm, usage_limit: e.target.value })}
                    placeholder="e.g. 50"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Expiry Date</label>
                <input
                  type="date"
                  value={couponForm.expires_at}
                  onChange={(e) => setCouponForm({ ...couponForm, expires_at: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={couponForm.is_active}
                  onChange={(e) => setCouponForm({ ...couponForm, is_active: e.target.checked })}
                  className="size-4 rounded border-slate-300 accent-slate-900"
                />
                <span className="text-xs font-semibold text-slate-700">Coupon Active & Redeemable</span>
              </label>
            </div>

            <div className="flex gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCouponModalOpen(false)}
                className="flex-1 h-10 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCoupon}
                className="flex-1 h-10 rounded-xl bg-slate-900 text-xs font-bold text-white hover:bg-slate-800"
              >
                {editingCoupon ? "Save Changes" : "Create Coupon"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ DELETE COUPON CONFIRMATION ============ */}
      {deleteCouponId && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm rounded-3xl border border-red-200 bg-white p-6 shadow-2xl text-center space-y-4">
            <div className="grid size-12 place-items-center rounded-2xl bg-red-50 mx-auto text-red-500">
              <Trash2 className="size-6" />
            </div>
            <h3 className="font-bold text-slate-900">Delete this promo coupon?</h3>
            <p className="text-xs text-slate-500">Shoppers will no longer be able to apply this discount code at checkout.</p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCouponId(null)}
                className="flex-1 h-9 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteCoupon(deleteCouponId)}
                className="flex-1 h-9 rounded-xl bg-red-600 text-xs font-bold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

AdminSettingsPage.layout = (page) => <AdminLayout>{page}</AdminLayout>;

export default AdminSettingsPage;
