# Graph Report - organo-marketplace-shop  (2026-12-04)

## Corpus Check
- 591 files · ~339,310 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 4, .css 2, .example 1)

## Summary
- 2997 nodes · 10938 edges · 187 communities (141 shown, 46 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.82)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c7ebec2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- API Routing and Errors
- central-pos.ts
- Homepage Content Builder
- PickupManager.tsx
- LabelView.tsx
- products/[slug]/page.tsx
- next
- schema.ts
- jdate
- ProductForm.tsx
- HttpError
- extra.ts
- Product Forms and Media
- Persian Dates and Accounting
- settings/page.tsx
- Database and Audit Migrations
- analytics-report.ts
- Store Header and Footer
- api/gateway.ts
- requirePage
- Footer and Navigation Builder
- Admin Shell and Access Control
- Cart and Customer Checkout
- Legacy Commerce Import
- audit/page.tsx
- faNum
- SEO and Page Rendering
- util.ts
- Feature Gap Documentation
- Project Toolchain
- app/layout.tsx
- services/gateway.ts
- Warehouse Inventory Schema
- Inventory Document Forms
- media-processing.ts
- api/crm.ts
- toast
- util.ts
- Update Management API
- blog/[slug]/page.tsx
- Database Update Tooling
- brands/[slug]/page.tsx
- Stock Alert Infrastructure
- Customer Wallet and Addresses
- Blog Taxonomy and Brands
- Legacy Media Import
- Stat
- Order Costs and Consumables
- Product Feature Documentation
- POS Database Schema
- Marketing and Loyalty Domains
- TypeScript Configuration
- Update Package Utilities
- Procurement and Consignment
- Commerce and Finance Docs
- Runtime Dependencies
- queries.ts
- seed.ts
- torobpay.ts
- Affiliate Commission Accounting
- Customer Groups and Campaigns
- public.ts
- Modal
- Storefront SEO Documentation
- Admin Route Inventory
- Snappay Gateway
- Media Database Schema
- Build and Database Scripts
- Product Inquiry Management
- api/affiliates.ts
- compare/page.tsx
- Public Forms and Image Pipeline
- Product and Order Schema
- Inventory POS Documentation
- Brand Cache and Pages
- update-package.ts
- watermark.ts
- Torobpay Gateway
- admin/page.tsx
- Rich Text Editor
- Secure Update Center
- Inventory Product Picker
- Package Update Validation
- Q: accounting inventory warehouse purchase invoice journal ledger stock payment
- app/page.tsx
- Warehouse Operations Docs
- Seller Marketplace
- MapPicker.tsx
- Payment Gateway Documentation
- Inventory Document Workflow
- Map Address Picker
- app/brands/page.tsx
- VariantDiscountForm.tsx
- MediaLibraryClient.tsx
- xlsx.ts
- SellerLoyaltyClient.tsx
- Customer Alerts
- InventoryConsumablesManager.tsx
- Seller Verification Forms
- Site Menu Administration
- Content Page Revisions
- SellerKycForm.tsx
- Abandoned Cart Tracking
- auth.ts
- Customer Withdrawal Management
- saman.ts
- Saman Gateway
- POS Terminal Migration
- Central Loyalty Migration
- Product View Analytics
- Q: MASTER PROMPT 07 — audit Organo consignment inventory and accounting patterns as a Business OS reference
- Q: MASTER PROMPT 08 — audit Organo inventory receipt, inter-warehouse transfer, returns and accounting patterns as reference
- Q: Compare Organo inventory and accounting reference patterns for MASTER PROMPT 09A
- CustomerAlertManager.tsx
- Analytics Consent Events
- Order Consumption Costs
- Specification Gaps and Refunds
- Font License Documentation
- Shipping Weight Utilities
- Vandar Gateway
- Graphify Project Map
- Loyalty Tier Documentation
- Legacy Import Mapping
- vandar.ts
- Customer Loyalty Tiers
- SiteMenuManager.tsx
- Fresh Produce Display
- Nextpay Gateway
- Active Session Security
- Admin Activity Feed
- Secure Admin Updates
- Blog Editorial Workflow
- export/route.ts
- Foreign Exchange Pricing Docs
- payment-gateways.ts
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
- shipping-weight.ts
- engines

## God Nodes (most connected - your core abstractions)
1. `requirePage()` - 227 edges
2. `toast()` - 206 edges
3. `PageHeader()` - 182 edges
4. `api()` - 178 edges
5. `next` - 177 edges
6. `getSettings()` - 172 edges
7. `drizzle-orm` - 170 edges
8. `lucide-react` - 164 edges
9. `db` - 162 edges
10. `HttpError` - 154 edges

## Surprising Connections (you probably didn't know these)
- `Organo organic marketplace` --references--> `Project documentation map`  [EXTRACTED]
  README.md → project-docs/README.md
- `lines()` --calls--> `str()`  [EXTRACTED]
  src/lib/api/community.ts → src/lib/util.ts
- `normalizePhone()` --calls--> `str()`  [EXTRACTED]
  src/lib/api/community.ts → src/lib/util.ts
- `assertProduct()` --calls--> `HttpError`  [EXTRACTED]
  src/lib/api/community.ts → src/lib/util.ts
- `pctToBps()` --calls--> `HttpError`  [EXTRACTED]
  src/lib/api/affiliates.ts → src/lib/util.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Commerce inventory and accounting flow** — project_docs_modules_04_commerce_order_transaction, project_docs_modules_02_inventory_stock_movements, project_docs_modules_05_finance_double_entry_journal [EXTRACTED 1.00]
- **قابلیت‌های تجارت و مدیریت فروشگاه ارگانو** — docs_development_vimashop_feature_gap_report_affiliate_marketing, docs_development_vimashop_feature_gap_report_loyalty_tiers, docs_development_vimashop_feature_gap_report_multi_warehouse_inventory, docs_development_vimashop_feature_gap_report_payment_gateway_integrations, docs_development_vimashop_feature_gap_report_product_price_history, docs_development_vimashop_feature_gap_report_site_menus, docs_development_vimashop_feature_gap_report_consent_based_analytics [EXTRACTED 1.00]
- **پایداری انتشار و حفاظت از داده‌های عملیاتی** — docs_development_vimashop_feature_gap_report_secure_admin_updater, docs_development_vimashop_feature_gap_report_backup_restore_readiness, docs_development_vimashop_feature_gap_report_operational_priority, docs_development_variant_scheduled_discounts_implementation_incremental_migration [EXTRACTED 1.00]
- **Organo API request lifecycle** — project_docs_01_architecture_central_api_router, project_docs_01_architecture_domain_api_handlers, project_docs_01_architecture_transactional_business_services, project_docs_01_architecture_session_authentication_rbac, project_docs_01_architecture_csrf_protection [EXTRACTED 1.00]
- **عملیاتی‌سازی قالب در چند ارائه‌دهنده پیامک** — docs_development_mediana_sms_implementation_mediana_sms_provider, docs_development_melipayamak_sms_implementation_melipayamak_sms_provider, docs_development_sms_pattern_operational_implementation_ippanel_provider, docs_development_sms_pattern_operational_implementation_sms_pattern_templates [INFERRED 0.85]
- **Server verified payment flows** — docs_development_all_payment_gateways_batch_payment_gateway_verification, docs_development_behpardakht_implementation_behpardakht_server_side_verification, docs_development_digipay_implementation_digipay_upg_verification [INFERRED 0.85]

## Communities (187 total, 46 thin omitted)

### Community 0 - "API Routing and Errors"
Cohesion: 0.04
Nodes (113): Ctx, DELETE, dynamic, GET, handle(), POST, PUT, routes (+105 more)

### Community 1 - "central-pos.ts"
Cohesion: 0.08
Nodes (31): carrierRates, carriers, centralBirthdaySms, discountUsages, loyaltyTierHistory, settings, variantScheduledDiscounts, Line (+23 more)

### Community 2 - "Homepage Content Builder"
Cohesion: 0.07
Nodes (59): dynamic, HomeBuilderPage(), metadata, BuilderPreview(), dynamic, metadata, Field(), HomeBuilderInspector() (+51 more)

### Community 3 - "PickupManager.tsx"
Cohesion: 0.31
Nodes (8): blank(), Center, days, defaults(), formatDate(), Hours, PickupManager(), PickupOrder

### Community 4 - "LabelView.tsx"
Cohesion: 0.11
Nodes (27): LabelsPage(), BarcodeDesignManager(), save(), Initial, api(), InvoiceDesigner(), save(), LabelDesigner() (+19 more)

### Community 5 - "products/[slug]/page.tsx"
Cohesion: 0.12
Nodes (37): Moderation(), ST, generateMetadata(), load, ORG, ProductPage(), BuyBox(), Choice (+29 more)

### Community 6 - "next"
Cohesion: 0.06
Nodes (26): next, react, Customer, Mode, Palette, paletteLabels, ProductDraft, starter (+18 more)

### Community 7 - "schema.ts"
Cohesion: 0.05
Nodes (70): drizzle-orm, sections, dynamic, dynamic, metadata, metadata, metadata, metadata (+62 more)

### Community 8 - "jdate"
Cohesion: 0.12
Nodes (51): JournalList(), AnalyticsPage(), AdminBlogPage(), Discounts(), Festivals(), LABEL, LoyaltyReports(), Marketplace() (+43 more)

### Community 9 - "ProductForm.tsx"
Cohesion: 0.11
Nodes (27): EditProduct(), NewProduct(), SellerEditProduct(), SellerNewProduct(), combos(), Compat, DeliveryEditor(), F() (+19 more)

### Community 10 - "HttpError"
Cohesion: 0.05
Nodes (102): Address, Compat, incompleteCarts, inventoryConsignmentLots, inventoryConsignmentUsages, inventoryDocuments, inventoryParties, inventoryProductConsumables (+94 more)

### Community 11 - "extra.ts"
Cohesion: 0.10
Nodes (33): metadata, accounts, detailAccounts, journalEntries, journalLines, posTerminals, sellerSmsSettings, smsLogs (+25 more)

### Community 12 - "Product Forms and Media"
Cohesion: 0.11
Nodes (25): BlogPostForm(), BlogPostInput, EMPTY, CategoryManager(), FAQ, Row, ImageUploader(), refreshLibrary() (+17 more)

### Community 13 - "Persian Dates and Accounting"
Cohesion: 0.10
Nodes (37): Carrier, CentralPosShipmentActions(), FestivalCreateForm(), FestivalEditButton(), FestivalForm(), submit(), FestivalInitial, Product (+29 more)

### Community 14 - "settings/page.tsx"
Cohesion: 0.17
Nodes (13): SettingsPage(), HeroEditor(), PaymentAccount, PosTerminalManager(), Terminal, ProductType, ProductTypeManager(), save() (+5 more)

### Community 15 - "Database and Audit Migrations"
Cohesion: 0.06
Nodes (40): "accounts", audit_entity, "audit_logs", "carrier_rates", "carriers", "categories", "detail_accounts", "discount_codes" (+32 more)

### Community 16 - "analytics-report.ts"
Cohesion: 0.83
Nodes (3): dayInTehran(), getAnalyticsReport(), validDate()

### Community 17 - "Store Header and Footer"
Cohesion: 0.09
Nodes (32): CartPage(), metadata, Categories(), metadata, FAQ, Faq(), metadata, metadata (+24 more)

### Community 18 - "api/gateway.ts"
Cohesion: 0.18
Nodes (13): metadata, Simulate(), payments, baseUrl(), snapPayEligibility(), host(), ZP_ERRORS, ZpMode (+5 more)

### Community 19 - "requirePage"
Cohesion: 0.06
Nodes (69): Access(), AppearancePage(), Page(), EditBlogPostPage(), NewBlogPostPage(), SeoSettingsPage(), BlogTaxonomyPage(), AdminBrandsPage() (+61 more)

### Community 20 - "Footer and Navigation Builder"
Cohesion: 0.12
Nodes (30): dynamic, FooterBuilderPage(), uid(), FooterBuilder(), makeColumn(), makeItem(), moved(), FooterContent() (+22 more)

### Community 21 - "Admin Shell and Access Control"
Cohesion: 0.11
Nodes (21): AdminLayout(), CustomerLayout(), OrdersLayout(), SellerLayout(), AdminShellFrame(), ADMIN_GROUPS, CUSTOMER_NAV, SELLER_NAV (+13 more)

### Community 22 - "Cart and Customer Checkout"
Cohesion: 0.08
Nodes (38): CustomerAddressesPage(), CustomerFavoritesPage(), CustomerWalletPage(), CartView(), firstPickupTime(), keyOf(), MapPicker, normalizeDigits() (+30 more)

### Community 23 - "Legacy Commerce Import"
Cohesion: 0.06
Nodes (23): blocks(), counts, pool, rows(), sourceAddresses, sourceAttributes, sourceBlogCategories, sourceCategoryProducts (+15 more)

### Community 24 - "audit/page.tsx"
Cohesion: 0.07
Nodes (39): ACTION_LABELS, Audit(), CATEGORIES, DETAIL_LABELS, dynamic, ENTITIES, entityHref(), labelForAction() (+31 more)

### Community 25 - "faNum"
Cohesion: 0.11
Nodes (35): Accounting(), ArAp(), Bal, CostAccounting(), DetailReport(), Ledger(), rangeSql(), SellerAccounts() (+27 more)

### Community 26 - "SEO and Page Rendering"
Cohesion: 0.16
Nodes (28): About(), fallback, generateMetadata(), Contact(), fallback, generateMetadata(), generateMetadata(), PublicFormPage() (+20 more)

### Community 27 - "util.ts"
Cohesion: 0.10
Nodes (25): CustomerOrder(), metadata, Tracking(), AdminOrder(), InvoicePage(), metadata, metadata, SellerOrder() (+17 more)

### Community 28 - "Feature Gap Documentation"
Cohesion: 0.07
Nodes (31): خوراک فعالیت و ممیزی مدیریت, همکاری در فروش و پورسانت بازاریابی, آمادگی پشتیبان‌گیری و بازیابی, گردش بازبینی چندنقشی وبلاگ, صفحات اختصاصی برند, صفحه‌ساز و الگوهای محتوایی, بازیابی محتوای حذف‌شده, امنیت نشست‌های حساب مشتری (+23 more)

### Community 29 - "Project Toolchain"
Cohesion: 0.11
Nodes (25): devDependencies, drizzle-kit@0.31.10, eslint@9.39.4, eslint-config-next@16.2.6, postcss@8.5.8, tailwindcss@4.1.17, @tailwindcss/postcss@4.1.17, @types/node@22.19.15 (+17 more)

### Community 30 - "app/layout.tsx"
Cohesion: 0.12
Nodes (22): dynamic, RootLayout(), viewport, AnalyticsTracker(), Attribution, AttributionTracker(), Toaster(), CurrencyInitializer() (+14 more)

### Community 31 - "services/gateway.ts"
Cohesion: 0.14
Nodes (24): nextPayRequest(), nextPayVerify(), post(), P, pasargadConfirm(), pasargadCreate(), behpardakhtCredentials(), digipayCredentials() (+16 more)

### Community 32 - "Warehouse Inventory Schema"
Cohesion: 0.13
Nodes (21): "products", products_pn_idx, products_status_idx, affiliate_product_rules, inventory_warehouse_single_default, inventory_warehouse_stock, inventory_warehouse_stock_lookup, inventory_warehouse_stock_product (+13 more)

### Community 33 - "Inventory Document Forms"
Cohesion: 0.08
Nodes (31): InvClient(), InventoryParty, PaymentAccount, Amount(), blank(), Choice, ConsignmentStock, Doc (+23 more)

### Community 34 - "media-processing.ts"
Cohesion: 0.16
Nodes (16): createImageVariants(), createProductImageVariants(), FORMATS, GeneratedMediaVariant, ImageCropRatio, ImageOutputFormat, ImageProcessingOptions, preferredImageFormats() (+8 more)

### Community 35 - "api/crm.ts"
Cohesion: 0.11
Nodes (20): accessRoles, customerBalances, customerCreditEntries, customerWalletEntries, customerWallets, giftCardEntries, giftCards, loyaltyPointEntries (+12 more)

### Community 36 - "toast"
Cohesion: 0.05
Nodes (49): CustomerWalletWithdrawalsPage(), A, AccountManager(), CASH_TYPES, DetailManager(), Dt, LEVELS, TYPES (+41 more)

### Community 37 - "util.ts"
Cohesion: 0.20
Nodes (13): CarriersPage(), AdminTicket(), Profile(), CustomerTicket(), localInputDate(), SellerRfq(), C, CarrierEditor() (+5 more)

### Community 38 - "Update Management API"
Cohesion: 0.19
Nodes (20): backupInventory(), commandVersion(), compareVersions(), currentVersion(), dynamic, ensureRoot(), execFile, GET() (+12 more)

### Community 39 - "blog/[slug]/page.tsx"
Cohesion: 0.14
Nodes (32): BlogPage(), generateMetadata(), LeadStory(), readMinutes(), SectionTitle(), SmallStory(), BlogPostPage(), generateMetadata() (+24 more)

### Community 40 - "Database Update Tooling"
Cohesion: 0.10
Nodes (13): backupDatabase(), base, changed, migrate(), packageDir, parseDbUrl(), { Pool }, require (+5 more)

### Community 41 - "brands/[slug]/page.tsx"
Cohesion: 0.27
Nodes (13): BrandPage(), findBrand(), generateMetadata(), attr(), Attrs, RichContent(), safeLimit(), Shortcode() (+5 more)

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
Cohesion: 0.10
Nodes (15): nextConfig, dotenv@17.3.1, pg@8.20.0, dotenv, pg, legacyBaseUrl, pool, root (+7 more)

### Community 46 - "Stat"
Cohesion: 0.07
Nodes (30): AffiliatesAdminPage(), dynamic, SearchParams, AdminLoyaltyPage(), AdminMarketingPage(), MediaLibraryPage(), CustomerAffiliatePage(), CustomerLoyaltyPage() (+22 more)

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
Cohesion: 0.11
Nodes (22): Customer and Loyalty, Customer Wallet, Favorites, Loyalty Points, Referral Rewards, Birthday Automation, Customer Groups, Marketing Campaign (+14 more)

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
Cohesion: 0.15
Nodes (17): Inventory Documents, Address Snapshot, Commerce and Shipping, Order Transaction, Payment Callback, Shipping Rates, Double Entry Journal, Saved Addresses (+9 more)

### Community 55 - "Runtime Dependencies"
Cohesion: 0.12
Nodes (16): dependencies, bcryptjs@^3.0.3, drizzle-orm@0.45.2, lucide-react@^1.48.0, next@16.2.6, react@19.2.6, react-dom@19.2.6, sanitize-html@^2.17.7 (+8 more)

### Community 56 - "queries.ts"
Cohesion: 0.16
Nodes (23): canonicalShopPath(), first(), generateMetadata(), normalizeShopParams(), RawShopParams, Shop(), SORTS, getHomeData() (+15 more)

### Community 57 - "seed.ts"
Cohesion: 0.10
Nodes (23): otpCodes, productAnswers, productImages, productQuestions, reviewVotes, supplyQuotes, ticketMessages, CHART (+15 more)

### Community 58 - "torobpay.ts"
Cohesion: 0.29
Nodes (11): Credentials, credentialsReady(), request(), tokenFor(), TorobOrder, torobPayCreate(), torobPayEligible(), torobPayRevert() (+3 more)

### Community 59 - "Affiliate Commission Accounting"
Cohesion: 0.23
Nodes (14): "journal_entries", "order_items", affiliate_clicks, affiliate_clicks_owner_created, affiliate_earning_item_owner, affiliate_earning_order, affiliate_earning_owner_status, affiliate_earning_reversal (+6 more)

### Community 60 - "Customer Groups and Campaigns"
Cohesion: 0.21
Nodes (14): access_roles, campaign_deliveries, campaign_delivery_event, campaign_delivery_pending, customer_balances, customer_credit_entries, customer_group_members, customer_group_phone (+6 more)

### Community 61 - "public.ts"
Cohesion: 0.10
Nodes (21): analyticsEvents, auditLogs, mediaFolders, mediaVariants, productAlertDeliveries, productAlertEvents, productAlertSubscriptions, productAlertVerifications (+13 more)

### Community 62 - "Modal"
Cohesion: 0.05
Nodes (50): lucide-react, CustomerSecurityPage(), dynamic, BlogOption, Brand, BrandManager(), Draft, empty() (+42 more)

### Community 63 - "Storefront SEO Documentation"
Cohesion: 0.14
Nodes (13): Storefront checkout payment and SEO, Canonical URLs and sitemap, Payment confirmation and purchase analytics, Shipping policy and carrier selection, Blog tag archive SEO, Blog tag SEO archives, Blog taxonomy canonical, Brand landing pages (+5 more)

### Community 64 - "Admin Route Inventory"
Cohesion: 0.18
Nodes (14): Catalog and Pricing, Category SEO, Product Variants, Cart Quote, Blog and Content, Blog SEO Sitemap, Blog Taxonomy, Editorial Review (+6 more)

### Community 65 - "Snappay Gateway"
Cohesion: 0.13
Nodes (20): Analytics Events, Analytics Operations, Audit Logs, Sales Funnel, Admin Access, Custom Roles, Role Based Access, Trash Restore (+12 more)

### Community 66 - "Media Database Schema"
Cohesion: 0.18
Nodes (14): accessToken(), action(), Credentials, normalizedBase(), request(), SnapEligibility, SnapPayBasket, snapPayCancel() (+6 more)

### Community 67 - "Build and Database Scripts"
Cohesion: 0.22
Nodes (10): "media", media_folder_created, "media_folders", media_folders_legacy_unique, media_folders_parent, media_legacy_unique, media_storage_path_unique, "media_variants" (+2 more)

### Community 68 - "Product Inquiry Management"
Cohesion: 0.15
Nodes (13): scripts, build, db:cache-legacy-media, db:import-legacy-commerce, db:import-legacy-media, db:migrate, dev, lint (+5 more)

### Community 69 - "api/affiliates.ts"
Cohesion: 0.16
Nodes (17): dynamic, affiliateClicks, affiliateEarnings, affiliateProductRules, affiliateProfiles, affiliateProgramSettings, affiliateWithdrawals, reverseJournal() (+9 more)

### Community 70 - "compare/page.tsx"
Cohesion: 0.29
Nodes (8): ComparePage(), generateMetadata(), PRODUCT_COMPARE_STORAGE_KEY, CompareProduct, price(), ProductCompareTable(), categories, currencyUnit()

### Community 71 - "Public Forms and Image Pipeline"
Cohesion: 0.18
Nodes (14): accessToken(), apiBase(), authenticatedPost(), cacheKey(), Credentials, digipayAmount(), digipayCreateTicket(), DigipayResult (+6 more)

### Community 72 - "Product and Order Schema"
Cohesion: 0.17
Nodes (12): Media Image Pipeline Implementation, پردازش و برش امن تصویر, ارائه تصویر واکنش‌گرا با srcSet, نسخه‌های واکنش‌گرای تصویر WebP و AVIF, Public Form Builder Implementation, فرم‌ساز عمومی, ثبت امن و snapshot پاسخ فرم, خروجی CSV امن برای صفحه‌گسترده (+4 more)

### Community 73 - "Inventory POS Documentation"
Cohesion: 0.23
Nodes (10): "orders", orders_affiliate_user, orders_pickup_capacity, pickup_centers, pickup_centers_active_name, product_inquiries, product_inquiries_phone_created, product_inquiries_product_created (+2 more)

### Community 74 - "Brand Cache and Pages"
Cohesion: 0.15
Nodes (19): Consignment FIFO, Inventory and Stock, Multi Warehouse Stock, Stock Movements, Warehouse Transfers, Accounting and Settlement, Chart of Accounts, Gateway Settlement (+11 more)

### Community 75 - "update-package.ts"
Cohesion: 0.27
Nodes (10): cleanPath(), crc32(), crcTable, extractEntries(), safeMigration(), UPDATE_MAX_ARCHIVE, UPDATE_MAX_EXPANDED, UPDATE_MAX_FILE (+2 more)

### Community 76 - "watermark.ts"
Cohesion: 0.31
Nodes (7): sharp, readMediaFile(), getSharp(), Sharp, applyUploadWatermark(), escapeXml(), positions

### Community 77 - "Torobpay Gateway"
Cohesion: 0.29
Nodes (11): behpardakhtCreatePayment(), BehpardakhtCredentials, behpardakhtOrderNumber(), behpardakhtReverse(), BehpardakhtTransaction, behpardakhtVerifyAndSettle(), decodeXml(), requireCredentials() (+3 more)

### Community 78 - "admin/page.tsx"
Cohesion: 0.17
Nodes (18): AdminHome(), dayInTehran(), EmptyState(), fa(), QuickLink(), SearchParams, validDate(), COLORS (+10 more)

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

### Community 83 - "Q: accounting inventory warehouse purchase invoice journal ledger stock payment"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: accounting inventory warehouse purchase invoice journal ledger stock payment, Source Nodes

### Community 84 - "app/page.tsx"
Cohesion: 0.20
Nodes (13): Login(), metadata, Home(), LoginForm(), toEn(), Story, StoryRail(), StoryStats (+5 more)

### Community 85 - "Warehouse Operations Docs"
Cohesion: 0.16
Nodes (18): Payment gateway integrations, Payment gateway verification, Provider callback verification, Behpardakht gateway, Behpardakht server side verification, Digipay gateway, Digipay UPG verification, Payment amount and provider matching (+10 more)

### Community 86 - "Seller Marketplace"
Cohesion: 0.20
Nodes (10): Organo application architecture, Central catch-all API router, Central application settings, CSRF protection for mutations, Domain-specific API handlers, Public catalog and content caches, Drizzle database schema and SQL migrations, Session authentication and authorization (+2 more)

### Community 87 - "MapPicker.tsx"
Cohesion: 0.25
Nodes (8): leaflet@^1.9.4, react-leaflet@^5.0.0, leaflet, react-leaflet, MapPicker, ClickMap(), MapPicker(), pin

### Community 88 - "Payment Gateway Documentation"
Cohesion: 0.22
Nodes (9): Public Cache Implementation, ابطال cache پس از تغییر داده, cache هدفمند محتوای عمومی, Site Menus Implementation, اعتبارسنجی پیوند منو, منوساز چندجایگاهی سایت, Storefront Announcement Visibility, پنهان‌سازی پیام در صفحات خصوصی و چاپ (+1 more)

### Community 89 - "Inventory Document Workflow"
Cohesion: 0.22
Nodes (7): اعتبارسنجی مجدد قیمت در checkout, مهاجرت افزایشی بدون حذف داده, ردیف مستقل تخفیف در فاکتور, تاریخ شمسی و ساعت تهران, قیمت‌گذاری پلکانی تعدادی, کمپین تخفیف زمان‌بندی‌شدهٔ تنوع, تخفیف زمان‌بندی‌شدهٔ تنوع کالا

### Community 90 - "Map Address Picker"
Cohesion: 0.25
Nodes (9): Seller Offers, Seller Marketplace, Seller Shipments, Seller Wallet, Customer Wallet Ledger, Product Inquiries, RFQ Quotes, Supply Requests (+1 more)

### Community 91 - "app/brands/page.tsx"
Cohesion: 0.25
Nodes (8): BrandsIndexPage(), generateMetadata(), getPublicBrandIndex(), readPublicBrandIndex, PUBLIC_BLOG_TAG, PUBLIC_BRANDS_TAG, PUBLIC_CATALOG_TAG, PUBLIC_SITE_PAGES_TAG

### Community 92 - "VariantDiscountForm.tsx"
Cohesion: 0.36
Nodes (6): JalaliDateTimePicker(), SupplyCalculate(), submit(), toman(), VariantDiscountForm(), VariantOption

### Community 93 - "MediaLibraryClient.tsx"
Cohesion: 0.36
Nodes (8): CropPreview(), FolderRow, MediaLibraryClient(), MediaRow, ProcessingOptions, processLabel(), sizeLabel(), staleProcessing()

### Community 94 - "xlsx.ts"
Cohesion: 0.31
Nodes (7): Cell, col(), crc32(), crcTable, createXlsx(), esc(), zip()

### Community 95 - "SellerLoyaltyClient.tsx"
Cohesion: 0.36
Nodes (6): SellerLoyaltyPage(), Data, Member, SellerLoyaltyClient(), Sms, LoadingBlock()

### Community 96 - "Customer Alerts"
Cohesion: 0.32
Nodes (7): Destination warehouse acceptance, Inventory document accounting entries, Multi-item inventory documents, Purchase consignment and adjustment receipts, Supplier-specific warehouses, Per-variant available stock validation, Multi-warehouse transfer workflow

### Community 97 - "InventoryConsumablesManager.tsx"
Cohesion: 0.29
Nodes (6): Data, Draft, InventoryConsumablesManager(), Product, Recipe, Variant

### Community 98 - "Seller Verification Forms"
Cohesion: 0.43
Nodes (7): extract(), Init, parameterExample(), providerLabel(), render(), SmsSender(), SmsTemplateEditor()

### Community 99 - "Site Menu Administration"
Cohesion: 0.29
Nodes (7): Order Shipment Variant Weight Fix, ترتیب تشخیص وزن کالا, محاسبه وزن مرسوله بر اساس تنوع, Pickup Centers Implementation, رزرو ظرفیت دریافت حضوری, مراکز دریافت حضوری سفارش, گردش آماده‌سازی و تحویل سفارش

### Community 100 - "Content Page Revisions"
Cohesion: 0.29
Nodes (7): Seller POS, POS Invoice, Invoice Template, Persian RTL, Responsive Layout, Theme Palette, UI Design System

### Community 101 - "SellerKycForm.tsx"
Cohesion: 0.32
Nodes (7): SellerProfile(), Doc, DocThumb(), Props, SellerKycForm(), ST, uploadFile()

### Community 102 - "Abandoned Cart Tracking"
Cohesion: 0.29
Nodes (6): Commerce inventory finance and marketing domains, Disk-based media storage, Next.js and React application stack, Organo organic marketplace, PostgreSQL with Drizzle ORM, Project technical documentation

### Community 103 - "auth.ts"
Cohesion: 0.22
Nodes (10): AdminIssues(), SellerIssues(), IssueRegister(), buckets, COOKIE, createSession(), currentSessionDigest(), destroySession() (+2 more)

### Community 104 - "Customer Withdrawal Management"
Cohesion: 0.52
Nodes (6): asciiDigits(), caretAfterDigits(), grouped(), onlyDigits(), PriceEditor(), PriceField

### Community 105 - "saman.ts"
Cohesion: 0.38
Nodes (5): requireTerminalId(), SAMAN_PAYMENT_URL, SamanCredentials, samanRequest(), samanVerify()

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

### Community 111 - "Q: MASTER PROMPT 07 — audit Organo consignment inventory and accounting patterns as a Business OS reference"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MASTER PROMPT 07 — audit Organo consignment inventory and accounting patterns as a Business OS reference, Source Nodes

### Community 112 - "Q: MASTER PROMPT 08 — audit Organo inventory receipt, inter-warehouse transfer, returns and accounting patterns as reference"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MASTER PROMPT 08 — audit Organo inventory receipt, inter-warehouse transfer, returns and accounting patterns as reference, Source Nodes

### Community 113 - "Q: Compare Organo inventory and accounting reference patterns for MASTER PROMPT 09A"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Compare Organo inventory and accounting reference patterns for MASTER PROMPT 09A, Source Nodes

### Community 114 - "CustomerAlertManager.tsx"
Cohesion: 0.38
Nodes (5): CustomerAlertsPage(), CustomerAlertManager(), Delivery, statusText, Subscription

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

### Community 124 - "vandar.ts"
Cohesion: 0.60
Nodes (4): call(), vandarCreate(), VandarResponse, vandarVerify()

### Community 127 - "SiteMenuManager.tsx"
Cohesion: 0.33
Nodes (6): emptyItem(), Menu, MenuItem, Placement, placementText, SiteMenuManager()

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

### Community 134 - "export/route.ts"
Cohesion: 0.50
Nodes (4): csvCell(), GET(), kindLabels, payLabels

### Community 135 - "Foreign Exchange Pricing Docs"
Cohesion: 0.50
Nodes (4): Fresh vegetable retail display, Home harvest produce image, Leafy greens and vegetables, Peppers, cucumbers and cabbage

### Community 136 - "payment-gateways.ts"
Cohesion: 0.50
Nodes (4): GatewayId, getPaymentGatewayOptions(), isGatewayEnabled(), LEGACY_LABELS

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

### Community 185 - "shipping-weight.ts"
Cohesion: 0.60
Nodes (4): explicitWeightGrams(), normalizeDigits(), VariantShippingWeight, variantShippingWeightGrams()

### Community 186 - "engines"
Cohesion: 0.67
Nodes (3): engines, node, yarn

## Knowledge Gaps
- **138 isolated node(s):** `Persian RTL`, `Theme Palette`, `Commerce inventory finance and marketing domains`, `Disk-based media storage`, `Next.js and React application stack` (+133 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 834 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Work-memory lessons

**Preferred sources** — corroborated by past sessions; start here.
- `inventory-accounting.ts` (3× useful, score=2.998573378)
- `returns.ts` (2× useful, score=1.999398578)
- `warehouse-stock-report.ts` (2× useful, score=1.999398578)
- `createInventoryDocument()` (2× useful, score=1.998573427)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `API Routing and Errors`, `Homepage Content Builder`, `LabelView.tsx`, `products/[slug]/page.tsx`, `schema.ts`, `jdate`, `ProductForm.tsx`, `extra.ts`, `Product Forms and Media`, `Persian Dates and Accounting`, `settings/page.tsx`, `Store Header and Footer`, `api/gateway.ts`, `requirePage`, `Footer and Navigation Builder`, `Admin Shell and Access Control`, `Cart and Customer Checkout`, `audit/page.tsx`, `faNum`, `SEO and Page Rendering`, `util.ts`, `Project Toolchain`, `app/layout.tsx`, `Inventory Document Forms`, `toast`, `util.ts`, `Update Management API`, `blog/[slug]/page.tsx`, `brands/[slug]/page.tsx`, `Legacy Media Import`, `Stat`, `Runtime Dependencies`, `queries.ts`, `public.ts`, `Modal`, `api/affiliates.ts`, `compare/page.tsx`, `admin/page.tsx`, `app/page.tsx`, `app/brands/page.tsx`, `VariantDiscountForm.tsx`, `Seller Verification Forms`, `SellerKycForm.tsx`, `auth.ts`, `CustomerAlertManager.tsx`, `SiteMenuManager.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **What connects `Persian RTL`, `Theme Palette`, `Commerce inventory finance and marketing domains` to the rest of the system?**
  _138 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `API Routing and Errors` be split into smaller, more focused modules?**
  _Cohesion score 0.04226579520697168 - nodes in this community are weakly interconnected._
- **Why does `HttpError` connect `API Routing and Errors` to `central-pos.ts`, `Homepage Content Builder`, `api/crm.ts`, `api/affiliates.ts`, `Update Management API`, `auth.ts`, `schema.ts`, `HttpError`, `extra.ts`, `api/gateway.ts`, `Footer and Navigation Builder`, `seed.ts`, `util.ts`, `public.ts`, `services/gateway.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `central-pos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07777777777777778 - nodes in this community are weakly interconnected._
- **Why does `getSettings()` connect `SEO and Page Rendering` to `API Routing and Errors`, `central-pos.ts`, `Homepage Content Builder`, `LabelView.tsx`, `products/[slug]/page.tsx`, `schema.ts`, `jdate`, `ProductForm.tsx`, `HttpError`, `extra.ts`, `settings/page.tsx`, `Store Header and Footer`, `api/gateway.ts`, `requirePage`, `Footer and Navigation Builder`, `Admin Shell and Access Control`, `Cart and Customer Checkout`, `faNum`, `util.ts`, `app/layout.tsx`, `services/gateway.ts`, `api/crm.ts`, `blog/[slug]/page.tsx`, `brands/[slug]/page.tsx`, `Stat`, `queries.ts`, `seed.ts`, `public.ts`, `api/affiliates.ts`, `compare/page.tsx`, `watermark.ts`, `app/page.tsx`, `app/brands/page.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Homepage Content Builder` be split into smaller, more focused modules?**
  _Cohesion score 0.07006151742993848 - nodes in this community are weakly interconnected._