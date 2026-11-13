# Graph Report - organo-marketplace-shop  (2026-11-13)

## Corpus Check
- Large corpus: 586 files · ~338,182 words. The full project was selected and indexed.

## Summary
- 2965 nodes · 10855 edges · 185 communities (141 shown, 44 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.82)
- Token cost: unavailable (semantic workers did not expose usage counters)

## Community Hubs (Navigation)
- API Routing and Errors
- Orders POS and Returns
- Homepage Content Builder
- Admin CRM Interfaces
- Settings and UI Components
- Product Detail Storefront
- Frontend Dependencies
- Authentication and Utilities
- Persian Formatting Helpers
- Public and Analytics APIs
- Staff Inventory Services
- Catalog Data and APIs
- Product Forms and Media
- Persian Dates and Accounting
- Modal and POS Components
- Database and Audit Migrations
- Loyalty and Affiliate Admin
- Store Header and Footer
- Audit Supply and KYC
- Reusable UI Components
- Footer and Navigation Builder
- Admin Shell and Access Control
- Cart and Customer Checkout
- Legacy Commerce Import
- Admin Inventory Pages
- Shipping Label Printing
- SEO and Page Rendering
- Order and Marketplace Detail
- Feature Gap Documentation
- Project Toolchain
- CRM and Discount Codes
- Payment Gateway Services
- Warehouse Inventory Schema
- Inventory Document Forms
- Seed Data and Seller Shipping
- Site Settings and Blog
- Seller Point of Sale
- Shop Discovery Queries
- Update Management API
- Blog and Sitemap
- Database Update Tooling
- Media Storage Services
- Stock Alert Infrastructure
- Customer Wallet and Addresses
- Blog Taxonomy and Brands
- Legacy Media Import
- Admin Dashboard
- Order Costs and Consumables
- Product Feature Documentation
- POS Database Schema
- Marketing and Loyalty Domains
- TypeScript Configuration
- Update Package Utilities
- Procurement and Consignment
- Commerce and Finance Docs
- Runtime Dependencies
- Rich Content Rendering
- Homepage and SEO
- Warehouse Services
- Affiliate Commission Accounting
- Customer Groups and Campaigns
- Barcode and Label Printing
- Foreign Exchange Pricing
- Storefront SEO Documentation
- Admin Route Inventory
- Snappay Gateway
- Media Database Schema
- Build and Database Scripts
- Product Inquiry Management
- Zarinpal Gateway
- DigiPay Gateway
- Public Forms and Image Pipeline
- Product and Order Schema
- Inventory POS Documentation
- Brand Cache and Pages
- Gateway Payment APIs
- Behpardakht Gateway
- Torobpay Gateway
- Inventory Discount Documentation
- Rich Text Editor
- Secure Update Center
- Inventory Product Picker
- Package Update Validation
- Storefront Checkout SEO
- Payment Verification Docs
- Warehouse Operations Docs
- Seller Marketplace
- Spreadsheet Export
- Payment Gateway Documentation
- Inventory Document Workflow
- Map Address Picker
- SMS Campaign Management
- Shipping Center Documentation
- POS Invoice and Design System
- Project Architecture Docs
- Organo Platform Architecture
- Customer Alerts
- Product Price Editing
- Seller Verification Forms
- Site Menu Administration
- Content Page Revisions
- Blog Category Migration
- Abandoned Cart Tracking
- Product Price History
- Customer Withdrawal Management
- Product Barcode Printing
- Inventory Repacking
- Saman Gateway
- POS Terminal Migration
- Central Loyalty Migration
- Product View Analytics
- Stories Content System
- Public Forms Migration
- Foreign Exchange Price Schema
- Site Menu Migration
- Analytics Consent Events
- Order Consumption Costs
- Specification Gaps and Refunds
- Font License Documentation
- Shipping Weight Utilities
- Vandar Gateway
- Graphify Project Map
- Loyalty Tier Documentation
- Legacy Import Mapping
- Loyalty Point Ledger
- Customer Loyalty Tiers
- Order Actual Cost Tracking
- Community and Support Docs
- Fresh Produce Display
- Nextpay Gateway
- Active Session Security
- Admin Activity Feed
- Secure Admin Updates
- Blog Editorial Workflow
- Licensed Product Imports
- Foreign Exchange Pricing Docs
- SMS Provider Integration
- Product Comparison Feature
- Variant Inventory Repacking
- Page Revision Schema
- Responsive Inventory UI
- Appearance Theme System
- Festival Product Targeting
- Homepage Builder Schema
- PostCSS Configuration
- Page Loading State
- Automation Rewards Migration
- Blog Starter Content
- POS Discount Guard
- Media Binary Removal
- Product Detail Migration
- Supply Quotation Expiry

## God Nodes (most connected - your core abstractions)
1. `requirePage()` - 227 edges
2. `toast()` - 206 edges
3. `PageHeader()` - 182 edges
4. `api()` - 178 edges
5. `next` - 177 edges
6. `getSettings()` - 172 edges
7. `drizzle-orm` - 170 edges
8. `lucide-react` - 163 edges
9. `db` - 162 edges
10. `HttpError` - 154 edges

## Surprising Connections (you probably didn't know these)
- `products_deleted_at` --indexes--> `"products"`  [EXTRACTED]
  drizzle/0052_content_trash.sql → drizzle/0000_init.sql
- `AppearancePage()` --calls--> `Palette`  [EXTRACTED]
  src/app/admin/appearance/page.tsx → src/components/AppearanceSettings.tsx
- `submit()` --indirect_call--> `sourceReference()`  [INFERRED]
  src/components/DigikalaProductImporter.tsx → src/lib/api/product-import.ts
- `makePreview()` --calls--> `toast()`  [EXTRACTED]
  src/components/FxPricingManager.tsx → src/components/client.tsx
- `pctToBps()` --calls--> `HttpError`  [EXTRACTED]
  src/lib/api/affiliates.ts → src/lib/util.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Server verified payment flows** — docs_development_all_payment_gateways_batch_payment_gateway_verification, docs_development_behpardakht_implementation_behpardakht_server_side_verification, docs_development_digipay_implementation_digipay_upg_verification [INFERRED 0.85]
- **عملیاتی‌سازی قالب در چند ارائه‌دهنده پیامک** — docs_development_mediana_sms_implementation_mediana_sms_provider, docs_development_melipayamak_sms_implementation_melipayamak_sms_provider, docs_development_sms_pattern_operational_implementation_ippanel_provider, docs_development_sms_pattern_operational_implementation_sms_pattern_templates [INFERRED 0.85]
- **قابلیت‌های تجارت و مدیریت فروشگاه ارگانو** — docs_development_vimashop_feature_gap_report_affiliate_marketing, docs_development_vimashop_feature_gap_report_loyalty_tiers, docs_development_vimashop_feature_gap_report_multi_warehouse_inventory, docs_development_vimashop_feature_gap_report_payment_gateway_integrations, docs_development_vimashop_feature_gap_report_product_price_history, docs_development_vimashop_feature_gap_report_site_menus, docs_development_vimashop_feature_gap_report_consent_based_analytics [EXTRACTED 1.00]
- **پایداری انتشار و حفاظت از داده‌های عملیاتی** — docs_development_vimashop_feature_gap_report_secure_admin_updater, docs_development_vimashop_feature_gap_report_backup_restore_readiness, docs_development_vimashop_feature_gap_report_operational_priority, docs_development_variant_scheduled_discounts_implementation_incremental_migration [EXTRACTED 1.00]
- **Commerce inventory and accounting flow** — project_docs_modules_04_commerce_order_transaction, project_docs_modules_02_inventory_stock_movements, project_docs_modules_05_finance_double_entry_journal [EXTRACTED 1.00]
- **Organo API request lifecycle** — project_docs_01_architecture_central_api_router, project_docs_01_architecture_domain_api_handlers, project_docs_01_architecture_transactional_business_services, project_docs_01_architecture_session_authentication_rbac, project_docs_01_architecture_csrf_protection [EXTRACTED 1.00]

## Communities (185 total, 44 thin omitted)

### Community 0 - "API Routing and Errors"
Cohesion: 0.05
Nodes (99): Ctx, DELETE, dynamic, GET, handle(), POST, PUT, routes (+91 more)

### Community 1 - "Orders POS and Returns"
Cohesion: 0.06
Nodes (75): Address, carrierRates, carriers, centralBirthdaySms, centralLoyaltyMembers, customerCreditEntries, customerWalletEntries, customerWallets (+67 more)

### Community 2 - "Homepage Content Builder"
Cohesion: 0.06
Nodes (64): dynamic, HomeBuilderPage(), metadata, Countdown(), fa(), Field(), HomeBuilderInspector(), NumberField() (+56 more)

### Community 3 - "Admin CRM Interfaces"
Cohesion: 0.07
Nodes (59): Access(), AppearancePage(), Page(), EditBlogPostPage(), NewBlogPostPage(), AdminBlogPage(), SeoSettingsPage(), BlogTaxonomyPage() (+51 more)

### Community 4 - "Settings and UI Components"
Cohesion: 0.05
Nodes (63): SettingsPage(), A, AccountManager(), CASH_TYPES, DetailManager(), Dt, LEVELS, TYPES (+55 more)

### Community 5 - "Product Detail Storefront"
Cohesion: 0.06
Nodes (63): Moderation(), ST, dynamic, RootLayout(), viewport, load, ORG, ProductPage() (+55 more)

### Community 6 - "Frontend Dependencies"
Cohesion: 0.05
Nodes (45): nextConfig, lucide-react, next, react, Mode, Palette, paletteLabels, BlogReviewActions() (+37 more)

### Community 7 - "Authentication and Utilities"
Cohesion: 0.10
Nodes (24): drizzle-orm, LABEL, sections, dynamic, csvCell(), GET(), kindLabels, payLabels (+16 more)

### Community 8 - "Persian Formatting Helpers"
Cohesion: 0.13
Nodes (50): Accounting(), ArAp(), Bal, CostAccounting(), DetailReport(), JournalList(), Ledger(), rangeSql() (+42 more)

### Community 9 - "Public and Analytics APIs"
Cohesion: 0.06
Nodes (50): accounts, analyticsEvents, auditLogs, incompleteCarts, journalLines, mediaFolders, mediaVariants, productAlertDeliveries (+42 more)

### Community 10 - "Staff Inventory Services"
Cohesion: 0.08
Nodes (51): Compat, inventoryConsignmentLots, inventoryConsignmentUsages, inventoryParties, inventoryProductConsumables, inventoryReceipts, inventoryRepackJobs, inventorySupplierPayments (+43 more)

### Community 11 - "Catalog Data and APIs"
Cohesion: 0.06
Nodes (38): CustomerAffiliatePage(), dynamic, affiliateClicks, affiliateEarnings, affiliateProductRules, affiliateProfiles, affiliateProgramSettings, affiliateWithdrawals (+30 more)

### Community 12 - "Product Forms and Media"
Cohesion: 0.07
Nodes (45): BlogPostForm(), BlogPostInput, EMPTY, CategoryManager(), FAQ, Row, ImageUploader(), refreshLibrary() (+37 more)

### Community 13 - "Persian Dates and Accounting"
Cohesion: 0.09
Nodes (40): Carrier, CentralPosShipmentActions(), FestivalCreateForm(), FestivalEditButton(), FestivalForm(), submit(), FestivalInitial, Product (+32 more)

### Community 14 - "Modal and POS Components"
Cohesion: 0.06
Nodes (39): CustomerSecurityPage(), dynamic, BlogOption, Brand, BrandManager(), Draft, empty(), RequestReturnButton() (+31 more)

### Community 15 - "Database and Audit Migrations"
Cohesion: 0.06
Nodes (40): "accounts", audit_entity, "audit_logs", "carrier_rates", "carriers", "categories", "detail_accounts", "discount_codes" (+32 more)

### Community 16 - "Loyalty and Affiliate Admin"
Cohesion: 0.07
Nodes (32): AffiliatesAdminPage(), AnalyticsPage(), dynamic, SearchParams, AdminLoyaltyPage(), AdminMarketingPage(), MediaLibraryPage(), SellerLoyaltyPage() (+24 more)

### Community 17 - "Store Header and Footer"
Cohesion: 0.11
Nodes (29): CartPage(), metadata, Categories(), metadata, PublicFormPage(), BuilderPreview(), dynamic, metadata (+21 more)

### Community 18 - "Audit Supply and KYC"
Cohesion: 0.13
Nodes (35): notifications, wallets, walletTransactions, audit(), notify(), scrub(), releaseAffiliateEarnings(), setProductStatus() (+27 more)

### Community 19 - "Reusable UI Components"
Cohesion: 0.10
Nodes (30): CarriersPage(), CategoriesPage(), Page(), SellerDetail(), SmsPage(), TicketDepartments(), AdminTicket(), UsersPage() (+22 more)

### Community 20 - "Footer and Navigation Builder"
Cohesion: 0.12
Nodes (29): dynamic, FooterBuilderPage(), uid(), FooterBuilder(), makeColumn(), makeItem(), moved(), FooterContent() (+21 more)

### Community 21 - "Admin Shell and Access Control"
Cohesion: 0.09
Nodes (26): AdminLayout(), CustomerLayout(), Login(), metadata, OrdersLayout(), AdminShellFrame(), LoginForm(), toEn() (+18 more)

### Community 22 - "Cart and Customer Checkout"
Cohesion: 0.10
Nodes (30): CartView(), firstPickupTime(), keyOf(), MapPicker, normalizeDigits(), PickupCenter, pickupDatesFor(), Row() (+22 more)

### Community 23 - "Legacy Commerce Import"
Cohesion: 0.06
Nodes (23): blocks(), counts, pool, rows(), sourceAddresses, sourceAttributes, sourceBlogCategories, sourceCategoryProducts (+15 more)

### Community 24 - "Admin Inventory Pages"
Cohesion: 0.12
Nodes (24): ACTION_LABELS, Audit(), CATEGORIES, DETAIL_LABELS, dynamic, ENTITIES, entityHref(), labelForAction() (+16 more)

### Community 25 - "Shipping Label Printing"
Cohesion: 0.14
Nodes (25): InvoicePage(), metadata, LabelPage(), metadata, metadata, OrderPrint(), metadata, OrderLabels() (+17 more)

### Community 26 - "SEO and Page Rendering"
Cohesion: 0.16
Nodes (27): About(), fallback, generateMetadata(), generateMetadata(), generateMetadata(), generateMetadata(), Contact(), fallback (+19 more)

### Community 27 - "Order and Marketplace Detail"
Cohesion: 0.14
Nodes (25): Marketplace(), OffersTab(), PendingProducts(), SellersTab(), WithdrawalsTab(), CustomerOrder(), Tracking(), AdminOrder() (+17 more)

### Community 28 - "Feature Gap Documentation"
Cohesion: 0.07
Nodes (31): خوراک فعالیت و ممیزی مدیریت, همکاری در فروش و پورسانت بازاریابی, آمادگی پشتیبان‌گیری و بازیابی, گردش بازبینی چندنقشی وبلاگ, صفحات اختصاصی برند, صفحه‌ساز و الگوهای محتوایی, بازیابی محتوای حذف‌شده, امنیت نشست‌های حساب مشتری (+23 more)

### Community 29 - "Project Toolchain"
Cohesion: 0.09
Nodes (28): devDependencies, drizzle-kit@0.31.10, eslint@9.39.4, eslint-config-next@16.2.6, postcss@8.5.8, tailwindcss@4.1.17, @tailwindcss/postcss@4.1.17, @types/node@22.19.15 (+20 more)

### Community 30 - "CRM and Discount Codes"
Cohesion: 0.12
Nodes (25): pool, accessRoles, campaignDeliveries, customerBalances, customerGroupMembers, customerGroups, discountCodes, marketingCampaigns (+17 more)

### Community 31 - "Payment Gateway Services"
Cohesion: 0.13
Nodes (22): digipayAmount(), digipayVerify(), P, pasargadConfirm(), pasargadCreate(), samanVerify(), behpardakhtCredentials(), digipayCredentials() (+14 more)

### Community 32 - "Warehouse Inventory Schema"
Cohesion: 0.13
Nodes (21): "products", products_pn_idx, products_status_idx, affiliate_product_rules, inventory_warehouse_single_default, inventory_warehouse_stock, inventory_warehouse_stock_lookup, inventory_warehouse_stock_product (+13 more)

### Community 33 - "Inventory Document Forms"
Cohesion: 0.11
Nodes (22): Amount(), blank(), Choice, ConsignmentStock, Doc, InventoryDocumentsClient(), key(), labels (+14 more)

### Community 34 - "Seed Data and Seller Shipping"
Cohesion: 0.10
Nodes (24): otpCodes, productAnswers, productQuestions, reviewVotes, sellerShipments, supplyQuotes, ticketDepartments, ticketMessages (+16 more)

### Community 35 - "Site Settings and Blog"
Cohesion: 0.21
Nodes (19): BlogPage(), LeadStory(), readMinutes(), SectionTitle(), SmallStory(), archiveDescription(), BlogTagArchivePage(), generateMetadata() (+11 more)

### Community 36 - "Seller Point of Sale"
Cohesion: 0.14
Nodes (19): AdminPosInvoice(), Invoice(), SellerPosInvoice(), Design, Line, PosInvoice(), centralPosItems, centralPosSales (+11 more)

### Community 37 - "Shop Discovery Queries"
Cohesion: 0.18
Nodes (20): ComparePage(), canonicalShopPath(), first(), generateMetadata(), normalizeShopParams(), RawShopParams, Shop(), SORTS (+12 more)

### Community 38 - "Update Management API"
Cohesion: 0.19
Nodes (20): backupInventory(), commandVersion(), compareVersions(), currentVersion(), dynamic, ensureRoot(), execFile, GET() (+12 more)

### Community 39 - "Blog and Sitemap"
Cohesion: 0.20
Nodes (19): BlogPostPage(), generateMetadata(), getPost(), dynamic, sitemap(), BlogShareActions(), blogTags, contentPages (+11 more)

### Community 40 - "Database Update Tooling"
Cohesion: 0.10
Nodes (13): backupDatabase(), base, changed, migrate(), packageDir, parseDbUrl(), { Pool }, require (+5 more)

### Community 41 - "Media Storage Services"
Cohesion: 0.16
Nodes (17): folderExists(), createImageVariants(), createProductImageVariants(), FORMATS, GeneratedMediaVariant, ImageCropRatio, ImageOutputFormat, ImageProcessingOptions (+9 more)

### Community 42 - "Stock Alert Infrastructure"
Cohesion: 0.16
Nodes (18): "product_variants", variants_sync_default_warehouse, enqueue_new_variant_restock_alert(), enqueue_product_price_drop_alert(), enqueue_product_restock_alert(), product_alert_deliveries, product_alert_deliveries_subscription, product_alert_events (+10 more)

### Community 43 - "Customer Wallet and Addresses"
Cohesion: 0.16
Nodes (18): "users", users_avatar_media, "customer_addresses", customer_addresses_one_default, customer_addresses_user, "customer_favorites", customer_favorites_user_created, customer_favorites_user_product (+10 more)

### Community 44 - "Blog Taxonomy and Brands"
Cohesion: 0.13
Nodes (16): blog_posts, blog_posts_category, blog_posts_status_published, content_pages, content_pages_status, footer_links, footer_links_order, brands (+8 more)

### Community 45 - "Legacy Media Import"
Cohesion: 0.12
Nodes (13): dotenv@17.3.1, pg@8.20.0, dotenv, pg, pool, root, { privateKey, publicKey }, privatePath (+5 more)

### Community 46 - "Admin Dashboard"
Cohesion: 0.17
Nodes (18): AdminHome(), dayInTehran(), EmptyState(), fa(), QuickLink(), SearchParams, validDate(), COLORS (+10 more)

### Community 47 - "Order Costs and Consumables"
Cohesion: 0.11
Nodes (18): ConsumableOption, Consumption, Cost, Detail, Line, OrderKind, PaymentAccount, Consumption (+10 more)

### Community 48 - "Product Feature Documentation"
Cohesion: 0.11
Nodes (20): Mediana Sms Implementation, ارائه‌دهنده پیامک مدیانا, تنظیمات ارائه‌دهندگان پیامک, Melipayamak Sms Implementation, ارائه‌دهنده پیامک ملی‌پیامک, اعتبارنامه مستقل پیامک فروشنده, Product Alert Subscriptions Implementation, صف رویداد اعلان محصول (+12 more)

### Community 49 - "POS Database Schema"
Cohesion: 0.14
Nodes (18): central_pos_created, central_pos_items, central_pos_items_sale, central_pos_sales, pos_terminal_seller_enabled, pos_terminals, seller_loyalty_clubs, seller_loyalty_member_club (+10 more)

### Community 50 - "Marketing and Loyalty Domains"
Cohesion: 0.12
Nodes (20): Address Snapshot, Customer and Loyalty, Customer Wallet, Favorites, Loyalty Points, Referral Rewards, Saved Addresses, Birthday Automation (+12 more)

### Community 51 - "TypeScript Configuration"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 52 - "Update Package Utilities"
Cohesion: 0.11
Nodes (12): central, centralBuffer, end, entries, files, local, manifest, manifestBytes (+4 more)

### Community 53 - "Procurement and Consignment"
Cohesion: 0.18
Nodes (15): inventory_consignment_lots, inventory_consignment_usage_lot, inventory_consignment_usage_ref, inventory_consignment_usages, inventory_consignments_variant_created, inventory_parties, inventory_receipts, inventory_receipts_party_created (+7 more)

### Community 54 - "Commerce and Finance Docs"
Cohesion: 0.16
Nodes (17): Inventory Documents, Commerce and Shipping, Order Transaction, Payment Callback, Shipping Rates, Accounting and Settlement, Double Entry Journal, Gateway Settlement (+9 more)

### Community 55 - "Runtime Dependencies"
Cohesion: 0.12
Nodes (16): dependencies, bcryptjs@^3.0.3, drizzle-orm@0.45.2, lucide-react@^1.48.0, next@16.2.6, react@19.2.6, react-dom@19.2.6, sanitize-html@^2.17.7 (+8 more)

### Community 56 - "Rich Content Rendering"
Cohesion: 0.27
Nodes (13): BrandPage(), findBrand(), generateMetadata(), attr(), Attrs, RichContent(), safeLimit(), Shortcode() (+5 more)

### Community 57 - "Homepage and SEO"
Cohesion: 0.23
Nodes (13): generateMetadata(), Home(), dynamic, robots(), StoryRail(), visitorKey(), isLocalHost(), jsonLd() (+5 more)

### Community 58 - "Warehouse Services"
Cohesion: 0.20
Nodes (13): metadata, orderHistory, warehouseIssues, scopeOf(), warehouseRoutes, can(), SessionUser, assertScope() (+5 more)

### Community 59 - "Affiliate Commission Accounting"
Cohesion: 0.23
Nodes (14): "journal_entries", "order_items", affiliate_clicks, affiliate_clicks_owner_created, affiliate_earning_item_owner, affiliate_earning_order, affiliate_earning_owner_status, affiliate_earning_reversal (+6 more)

### Community 60 - "Customer Groups and Campaigns"
Cohesion: 0.21
Nodes (14): access_roles, campaign_deliveries, campaign_delivery_event, campaign_delivery_pending, customer_balances, customer_credit_entries, customer_group_members, customer_group_phone (+6 more)

### Community 61 - "Barcode and Label Printing"
Cohesion: 0.22
Nodes (11): LabelsPage(), BarcodeDesignManager(), save(), Initial, InvoiceDesigner(), save(), LabelDesigner(), PH (+3 more)

### Community 62 - "Foreign Exchange Pricing"
Cohesion: 0.16
Nodes (12): CURRENCIES, FxPreviewLine, FxPricingManager(), applyPrices(), makePreview(), saveRate(), saveRule(), FxRate (+4 more)

### Community 63 - "Storefront SEO Documentation"
Cohesion: 0.14
Nodes (13): Storefront checkout payment and SEO, Canonical URLs and sitemap, Payment confirmation and purchase analytics, Shipping policy and carrier selection, Blog tag archive SEO, Blog tag SEO archives, Blog taxonomy canonical, Brand landing pages (+5 more)

### Community 64 - "Admin Route Inventory"
Cohesion: 0.18
Nodes (14): Catalog and Pricing, Category SEO, Product Variants, Cart Quote, Blog and Content, Blog SEO Sitemap, Blog Taxonomy, Editorial Review (+6 more)

### Community 65 - "Snappay Gateway"
Cohesion: 0.19
Nodes (14): Analytics Events, Analytics Operations, Audit Logs, Sales Funnel, Admin Access, Custom Roles, Role Based Access, Trash Restore (+6 more)

### Community 66 - "Media Database Schema"
Cohesion: 0.20
Nodes (12): accessToken(), action(), Credentials, normalizedBase(), request(), SnapEligibility, SnapPayBasket, snapPayCreateToken() (+4 more)

### Community 67 - "Build and Database Scripts"
Cohesion: 0.22
Nodes (10): "media", media_folder_created, "media_folders", media_folders_legacy_unique, media_folders_parent, media_legacy_unique, media_storage_path_unique, "media_variants" (+2 more)

### Community 68 - "Product Inquiry Management"
Cohesion: 0.15
Nodes (13): scripts, build, db:cache-legacy-media, db:import-legacy-commerce, db:import-legacy-media, db:migrate, dev, lint (+5 more)

### Community 69 - "Zarinpal Gateway"
Cohesion: 0.21
Nodes (11): dynamic, ProductInquiriesPage(), Inquiry, InquiryRow, Operator, ProductInquiryManager(), roleLabels, SelectedInquiry (+3 more)

### Community 70 - "DigiPay Gateway"
Cohesion: 0.26
Nodes (10): metadata, Simulate(), host(), ZP_ERRORS, ZpMode, zpMode(), zpRequest(), ZpResp (+2 more)

### Community 71 - "Public Forms and Image Pipeline"
Cohesion: 0.22
Nodes (12): accessToken(), apiBase(), authenticatedPost(), cacheKey(), Credentials, digipayCreateTicket(), DigipayResult, parseResponse() (+4 more)

### Community 72 - "Product and Order Schema"
Cohesion: 0.17
Nodes (12): Media Image Pipeline Implementation, پردازش و برش امن تصویر, ارائه تصویر واکنش‌گرا با srcSet, نسخه‌های واکنش‌گرای تصویر WebP و AVIF, Public Form Builder Implementation, فرم‌ساز عمومی, ثبت امن و snapshot پاسخ فرم, خروجی CSV امن برای صفحه‌گسترده (+4 more)

### Community 73 - "Inventory POS Documentation"
Cohesion: 0.23
Nodes (10): "orders", orders_affiliate_user, orders_pickup_capacity, pickup_centers, pickup_centers_active_name, product_inquiries, product_inquiries_phone_created, product_inquiries_product_created (+2 more)

### Community 74 - "Brand Cache and Pages"
Cohesion: 0.21
Nodes (12): Consignment FIFO, Inventory and Stock, Multi Warehouse Stock, Stock Movements, Warehouse Transfers, Chart of Accounts, Point of Sale, POS Discounts (+4 more)

### Community 75 - "Gateway Payment APIs"
Cohesion: 0.23
Nodes (9): BrandsIndexPage(), getPublicBrandIndex(), readPublicBrandIndex, invalidatePublicBrandCache(), invalidatePublicContentCache(), PUBLIC_BLOG_TAG, PUBLIC_BRANDS_TAG, PUBLIC_CATALOG_TAG (+1 more)

### Community 76 - "Behpardakht Gateway"
Cohesion: 0.24
Nodes (9): baseUrl(), GatewayId, getPaymentGatewayOptions(), isGatewayEnabled(), LEGACY_LABELS, snapPayMobile(), snapPayTransactionId(), startGatewayPayment() (+1 more)

### Community 77 - "Torobpay Gateway"
Cohesion: 0.29
Nodes (11): behpardakhtCreatePayment(), BehpardakhtCredentials, behpardakhtOrderNumber(), behpardakhtReverse(), BehpardakhtTransaction, behpardakhtVerifyAndSettle(), decodeXml(), requireCredentials() (+3 more)

### Community 78 - "Inventory Discount Documentation"
Cohesion: 0.29
Nodes (11): Credentials, credentialsReady(), request(), tokenFor(), TorobOrder, torobPayCreate(), torobPayEligible(), torobPayRevert() (+3 more)

### Community 79 - "Rich Text Editor"
Cohesion: 0.18
Nodes (10): Admin marketing hub and product pricing, Affiliate commission accounting, Marketing hub, Weighted average inventory cost, Affiliate attribution window, Affiliate commission ledger, Affiliate marketing and commissions, Affiliate withdrawal settlement (+2 more)

### Community 80 - "Secure Update Center"
Cohesion: 0.18
Nodes (11): انبار مرکزی پیش‌فرض, Multi Warehouse Implementation, مدیریت چند انبار, انتقال موجودی بین انبارها, Quantity Price Tiers Implementation, قیمت‌گذاری پلکانی بر اساس تعداد, اعمال تخفیف پلکانی در سفارش, کنترل کف قیمت پس از تخفیف (+3 more)

### Community 81 - "Inventory Product Picker"
Cohesion: 0.22
Nodes (7): ckeditor5@^48.5.2, @ckeditor/ckeditor5-react@^11.2.0, ckeditor5, @ckeditor/ckeditor5-react, InternalUploadAdapter, RichEditorInner(), UploadPlugin()

### Community 82 - "Package Update Validation"
Cohesion: 0.20
Nodes (8): AdminUpdateCenter(), Backup, checkState, numberFa(), ReadinessCheck, ResponseState, stateText, UpdatePackage

### Community 83 - "Storefront Checkout SEO"
Cohesion: 0.25
Nodes (8): InvClient(), InventoryParty, PaymentAccount, InventoryChoice, InventoryParty, InventoryProductPicker(), normalize(), PaymentAccount

### Community 84 - "Payment Verification Docs"
Cohesion: 0.27
Nodes (10): cleanPath(), crc32(), crcTable, extractEntries(), safeMigration(), UPDATE_MAX_ARCHIVE, UPDATE_MAX_EXPANDED, UPDATE_MAX_FILE (+2 more)

### Community 85 - "Warehouse Operations Docs"
Cohesion: 0.22
Nodes (10): Nextpay Implementation, درگاه پرداخت نکست‌پی, تأیید سروری پرداخت, Payment Gateways Roadmap, قراردادهای پذیرنده درگاه, سامانه یکپارچه درگاه‌های پرداخت, Snappay Implementation, بررسی واجدشرایط‌بودن خرید اعتباری (+2 more)

### Community 86 - "Seller Marketplace"
Cohesion: 0.20
Nodes (10): Organo application architecture, Central catch-all API router, Central application settings, CSRF protection for mutations, Domain-specific API handlers, Public catalog and content caches, Drizzle database schema and SQL migrations, Session authentication and authorization (+2 more)

### Community 87 - "Spreadsheet Export"
Cohesion: 0.31
Nodes (7): sharp, readMediaFile(), getSharp(), Sharp, applyUploadWatermark(), escapeXml(), positions

### Community 88 - "Payment Gateway Documentation"
Cohesion: 0.22
Nodes (9): Public Cache Implementation, ابطال cache پس از تغییر داده, cache هدفمند محتوای عمومی, Site Menus Implementation, اعتبارسنجی پیوند منو, منوساز چندجایگاهی سایت, Storefront Announcement Visibility, پنهان‌سازی پیام در صفحات خصوصی و چاپ (+1 more)

### Community 89 - "Inventory Document Workflow"
Cohesion: 0.22
Nodes (7): اعتبارسنجی مجدد قیمت در checkout, مهاجرت افزایشی بدون حذف داده, ردیف مستقل تخفیف در فاکتور, تاریخ شمسی و ساعت تهران, قیمت‌گذاری پلکانی تعدادی, کمپین تخفیف زمان‌بندی‌شدهٔ تنوع, تخفیف زمان‌بندی‌شدهٔ تنوع کالا

### Community 90 - "Map Address Picker"
Cohesion: 0.25
Nodes (9): Seller Offers, Seller Marketplace, Seller Shipments, Seller Wallet, Customer Wallet Ledger, Product Inquiries, RFQ Quotes, Supply Requests (+1 more)

### Community 91 - "SMS Campaign Management"
Cohesion: 0.31
Nodes (7): Cell, col(), crc32(), crcTable, createXlsx(), esc(), zip()

### Community 92 - "Shipping Center Documentation"
Cohesion: 0.36
Nodes (6): JalaliDateTimePicker(), SupplyCalculate(), submit(), toman(), VariantDiscountForm(), VariantOption

### Community 93 - "POS Invoice and Design System"
Cohesion: 0.36
Nodes (8): CropPreview(), FolderRow, MediaLibraryClient(), MediaRow, ProcessingOptions, processLabel(), sizeLabel(), staleProcessing()

### Community 94 - "Project Architecture Docs"
Cohesion: 0.31
Nodes (8): blank(), Center, days, defaults(), formatDate(), Hours, PickupManager(), PickupOrder

### Community 95 - "Organo Platform Architecture"
Cohesion: 0.25
Nodes (8): Payment gateway integrations, Payment gateway verification, Provider callback verification, Behpardakht gateway, Behpardakht server side verification, Digipay gateway, Digipay UPG verification, Payment amount and provider matching

### Community 96 - "Customer Alerts"
Cohesion: 0.32
Nodes (7): Destination warehouse acceptance, Inventory document accounting entries, Multi-item inventory documents, Purchase consignment and adjustment receipts, Supplier-specific warehouses, Per-variant available stock validation, Multi-warehouse transfer workflow

### Community 97 - "Product Price Editing"
Cohesion: 0.29
Nodes (7): leaflet@^1.9.4, react-leaflet@^5.0.0, leaflet, react-leaflet, ClickMap(), MapPicker(), pin

### Community 98 - "Seller Verification Forms"
Cohesion: 0.43
Nodes (7): extract(), Init, parameterExample(), providerLabel(), render(), SmsSender(), SmsTemplateEditor()

### Community 99 - "Site Menu Administration"
Cohesion: 0.29
Nodes (7): Order Shipment Variant Weight Fix, ترتیب تشخیص وزن کالا, محاسبه وزن مرسوله بر اساس تنوع, Pickup Centers Implementation, رزرو ظرفیت دریافت حضوری, مراکز دریافت حضوری سفارش, گردش آماده‌سازی و تحویل سفارش

### Community 100 - "Content Page Revisions"
Cohesion: 0.29
Nodes (7): Seller POS, POS Invoice, Invoice Template, Persian RTL, Responsive Layout, Theme Palette, UI Design System

### Community 101 - "Blog Category Migration"
Cohesion: 0.29
Nodes (6): Admin POS discovery and printing modules, Catalog inventory commerce and finance modules, Cross-module architecture documentation, Cross-module contracts and API route indexes, Customer marketing content and media modules, Project documentation map

### Community 102 - "Abandoned Cart Tracking"
Cohesion: 0.29
Nodes (6): Commerce inventory finance and marketing domains, Disk-based media storage, Next.js and React application stack, Organo organic marketplace, PostgreSQL with Drizzle ORM, Project technical documentation

### Community 103 - "Product Price History"
Cohesion: 0.38
Nodes (5): CustomerAlertsPage(), CustomerAlertManager(), Delivery, statusText, Subscription

### Community 104 - "Customer Withdrawal Management"
Cohesion: 0.52
Nodes (6): asciiDigits(), caretAfterDigits(), grouped(), onlyDigits(), PriceEditor(), PriceField

### Community 105 - "Product Barcode Printing"
Cohesion: 0.38
Nodes (6): Doc, DocThumb(), Props, SellerKycForm(), ST, uploadFile()

### Community 106 - "Inventory Repacking"
Cohesion: 0.33
Nodes (6): emptyItem(), Menu, MenuItem, Placement, placementText, SiteMenuManager()

### Community 107 - "Saman Gateway"
Cohesion: 0.33
Nodes (5): Content page templates and revisions, Content page revision history, Reusable content page templates, Content trash and recovery, Soft deletion and recovery

### Community 108 - "POS Terminal Migration"
Cohesion: 0.53
Nodes (5): "blog_categories", blog_categories_name_unique, blog_categories_order, "blog_tags", blog_tags_name_unique

### Community 109 - "Central Loyalty Migration"
Cohesion: 0.47
Nodes (4): incomplete_carts, incomplete_carts_customer, incomplete_carts_status_updated, incomplete_carts_analytics_session

### Community 110 - "Product View Analytics"
Cohesion: 0.53
Nodes (5): product_price_history, product_price_history_offer_created, product_price_history_product_created, product_price_history_variant_created, product_price_drop_alert

### Community 111 - "Stories Content System"
Cohesion: 0.53
Nodes (4): CustomerWalletWithdrawalsPage(), CustomerWithdrawalManager(), Row, toman()

### Community 112 - "Public Forms Migration"
Cohesion: 0.47
Nodes (4): metadata, ProductBarcodePage(), ProductBarcodePrint(), Variant

### Community 113 - "Foreign Exchange Price Schema"
Cohesion: 0.47
Nodes (4): InventoryRepackForm(), RepackVariant, InventoryRepackPicker(), RepackProduct

### Community 114 - "Site Menu Migration"
Cohesion: 0.40
Nodes (4): requireTerminalId(), SAMAN_PAYMENT_URL, SamanCredentials, samanRequest()

### Community 115 - "Analytics Consent Events"
Cohesion: 0.60
Nodes (4): pos_terminal_seller_enabled, pos_terminals, seller_loyalty_reward_owner, seller_loyalty_rewards

### Community 116 - "Order Consumption Costs"
Cohesion: 0.60
Nodes (4): central_birthday_sms, central_loyalty_consent_birthday, central_loyalty_members, central_loyalty_updated

### Community 117 - "Specification Gaps and Refunds"
Cohesion: 0.60
Nodes (4): product_view_logs, product_view_logs_product_viewed, product_view_presence, product_view_presence_product_seen

### Community 118 - "Font License Documentation"
Cohesion: 0.60
Nodes (4): stories, stories_public_order, story_interactions, story_interactions_story_liked

### Community 119 - "Shipping Weight Utilities"
Cohesion: 0.70
Nodes (4): public_form_submissions, public_form_submissions_form_created, public_forms, public_forms_status_updated

### Community 120 - "Vandar Gateway"
Cohesion: 0.70
Nodes (4): fx_product_prices, fx_product_prices_currency_idx, fx_product_prices_product_idx, fx_rates

### Community 121 - "Graphify Project Map"
Cohesion: 0.70
Nodes (4): site_menu_items, site_menu_items_deleted_at, site_menu_items_order, site_menus

### Community 122 - "Loyalty Tier Documentation"
Cohesion: 0.70
Nodes (4): analytics_events, analytics_events_created_expires, analytics_events_product_created, analytics_events_session_type_created

### Community 123 - "Legacy Import Mapping"
Cohesion: 0.60
Nodes (4): inventory_product_consumables, inventory_product_consumables_product_idx, order_consumptions, order_consumptions_order_idx

### Community 124 - "Loyalty Point Ledger"
Cohesion: 0.40
Nodes (5): Refund Reversal, API Contract, Financial Reconciliation, Production Runbook, Specification Gaps

### Community 126 - "Order Actual Cost Tracking"
Cohesion: 0.60
Nodes (4): explicitWeightGrams(), normalizeDigits(), VariantShippingWeight, variantShippingWeightGrams()

### Community 127 - "Community and Support Docs"
Cohesion: 0.60
Nodes (4): call(), vandarCreate(), VandarResponse, vandarVerify()

### Community 129 - "Nextpay Gateway"
Cohesion: 0.50
Nodes (4): عضویت باشگاه مرکزی مشتریان, Loyalty Tiers Implementation, تاریخچه تغییر سطح وفاداری, سطوح وفاداری باشگاه مشتریان

### Community 130 - "Active Session Security"
Cohesion: 0.83
Nodes (3): "legacy_import_map", legacy_import_map_target, legacy_import_map_unique

### Community 131 - "Admin Activity Feed"
Cohesion: 0.83
Nodes (3): loyalty_point_entries, loyalty_point_kind_created, loyalty_point_user_created

### Community 132 - "Secure Admin Updates"
Cohesion: 0.83
Nodes (3): loyalty_tier_history, loyalty_tier_history_created, loyalty_tier_history_ref

### Community 133 - "Blog Editorial Workflow"
Cohesion: 0.83
Nodes (3): order_cost_entries, order_cost_entries_item_idx, order_cost_entries_order_idx

### Community 134 - "Licensed Product Imports"
Cohesion: 0.50
Nodes (4): Community Support, Notifications, Product Reviews, Support Tickets

### Community 135 - "Foreign Exchange Pricing Docs"
Cohesion: 0.50
Nodes (4): Fresh vegetable retail display, Home harvest produce image, Leafy greens and vegetables, Peppers, cucumbers and cabbage

### Community 136 - "SMS Provider Integration"
Cohesion: 0.83
Nodes (3): nextPayRequest(), nextPayVerify(), post()

### Community 137 - "Product Comparison Feature"
Cohesion: 0.67
Nodes (3): Active sessions and account security, Hashed account sessions, Session revocation

### Community 140 - "Responsive Inventory UI"
Cohesion: 0.67
Nodes (3): Blog content types and editorial workflow, Blog media content types, Editorial review workflow

### Community 141 - "Appearance Theme System"
Cohesion: 0.67
Nodes (3): Licensed product import workflow, Draft product import, Licensed product data import

### Community 142 - "Festival Product Targeting"
Cohesion: 0.67
Nodes (3): Confirmed price preview, Foreign exchange pricing, Manual foreign exchange rate

### Community 143 - "Homepage Builder Schema"
Cohesion: 0.67
Nodes (3): Ghasedak SMS provider, Ghasedak SMS provider, SMS delivery retry reference

### Community 144 - "PostCSS Configuration"
Cohesion: 0.67
Nodes (3): Product Comparison Implementation, فهرست مقایسه در localStorage, مقایسه محصولات فروشگاه

## Knowledge Gaps
- **139 isolated node(s):** `Responsive inventory administration`, `Appearance themes`, `Behpardakht gateway`, `Festival editing`, `Shipping policy and carrier selection` (+134 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 810 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **44 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Frontend Dependencies` to `API Routing and Errors`, `Homepage Content Builder`, `Admin CRM Interfaces`, `Settings and UI Components`, `Product Detail Storefront`, `Authentication and Utilities`, `Persian Formatting Helpers`, `Public and Analytics APIs`, `Catalog Data and APIs`, `Product Forms and Media`, `Persian Dates and Accounting`, `Modal and POS Components`, `Loyalty and Affiliate Admin`, `Store Header and Footer`, `Reusable UI Components`, `Footer and Navigation Builder`, `Admin Shell and Access Control`, `Cart and Customer Checkout`, `Admin Inventory Pages`, `Shipping Label Printing`, `SEO and Page Rendering`, `Order and Marketplace Detail`, `Project Toolchain`, `Inventory Document Forms`, `Site Settings and Blog`, `Seller Point of Sale`, `Shop Discovery Queries`, `Update Management API`, `Blog and Sitemap`, `Admin Dashboard`, `Runtime Dependencies`, `Rich Content Rendering`, `Homepage and SEO`, `Warehouse Services`, `Barcode and Label Printing`, `Foreign Exchange Pricing`, `Zarinpal Gateway`, `DigiPay Gateway`, `Gateway Payment APIs`, `Behpardakht Gateway`, `Shipping Center Documentation`, `Seller Verification Forms`, `Product Price History`, `Product Barcode Printing`, `Inventory Repacking`, `Public Forms Migration`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **What connects `Responsive inventory administration`, `Appearance themes`, `Behpardakht gateway` to the rest of the system?**
  _139 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `API Routing and Errors` be split into smaller, more focused modules?**
  _Cohesion score 0.04548746921628278 - nodes in this community are weakly interconnected._
- **Why does `drizzle-orm` connect `Authentication and Utilities` to `API Routing and Errors`, `Orders POS and Returns`, `Homepage Content Builder`, `Admin CRM Interfaces`, `Settings and UI Components`, `Product Detail Storefront`, `Persian Formatting Helpers`, `Public and Analytics APIs`, `Staff Inventory Services`, `Catalog Data and APIs`, `Loyalty and Affiliate Admin`, `Store Header and Footer`, `Audit Supply and KYC`, `Reusable UI Components`, `Footer and Navigation Builder`, `Admin Shell and Access Control`, `Admin Inventory Pages`, `Shipping Label Printing`, `SEO and Page Rendering`, `Order and Marketplace Detail`, `Project Toolchain`, `CRM and Discount Codes`, `Payment Gateway Services`, `Seed Data and Seller Shipping`, `Seller Point of Sale`, `Shop Discovery Queries`, `Update Management API`, `Blog and Sitemap`, `Media Storage Services`, `Admin Dashboard`, `Runtime Dependencies`, `Rich Content Rendering`, `Warehouse Services`, `DigiPay Gateway`, `Gateway Payment APIs`, `Behpardakht Gateway`, `Spreadsheet Export`, `Stories Content System`, `Public Forms Migration`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `Orders POS and Returns` be split into smaller, more focused modules?**
  _Cohesion score 0.05512016718913271 - nodes in this community are weakly interconnected._
- **Why does `toast()` connect `Settings and UI Components` to `Homepage Content Builder`, `Admin CRM Interfaces`, `Product Detail Storefront`, `Frontend Dependencies`, `Persian Formatting Helpers`, `Product Forms and Media`, `Persian Dates and Accounting`, `Modal and POS Components`, `Loyalty and Affiliate Admin`, `Reusable UI Components`, `Footer and Navigation Builder`, `Cart and Customer Checkout`, `Order and Marketplace Detail`, `Inventory Document Forms`, `Shop Discovery Queries`, `Order Costs and Consumables`, `Barcode and Label Printing`, `Foreign Exchange Pricing`, `Zarinpal Gateway`, `Shipping Center Documentation`, `POS Invoice and Design System`, `Project Architecture Docs`, `Seller Verification Forms`, `Product Price History`, `Customer Withdrawal Management`, `Product Barcode Printing`, `Inventory Repacking`, `Stories Content System`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `Homepage Content Builder` be split into smaller, more focused modules?**
  _Cohesion score 0.06167527251864601 - nodes in this community are weakly interconnected._
