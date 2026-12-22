# Pages

Every screen, its route and its design file. Open `design/preview/<Design>.html` in a browser to see it, and read `design/source/<Design>.dc.html` for exact text and behaviour.

## Phase 1: first launch

| Route | Page | Design |
|---|---|---|
| `/business` | Home, B2B | Main |
| `/home-and-farm` | Home, B2C | HomeRetail |
| `/products` | Product catalogue | Products |
| `/products/agricultural-products` | Agricultural products | DivisionAgri |
| `/products/fertilizers` | Fertilizers | DivisionFert |
| `/products/construction-materials` | Construction materials | DivisionBuild |
| `/product/[slug]` | Product page | ProductDetail |
| `/quote` | Bulk quote form | Quote |
| `/my-list` | My list, B2C | RetailList |
| `/about` | About us | About |
| `/contact` | Contact | Contact |
| `not-found, error, loading, empty states` | Small screens: search, empty, error | States |
| `/privacy-and-terms` | Privacy and terms | Legal |
| `/admin/login` | Admin: Log in | AdminLogin |
| `/admin` | Admin: Dashboard | Admin |
| `/admin/enquiries` | Admin: Enquiries | AdminEnquiries |
| `/admin/enquiries/[id]` | Admin: Enquiry MS-0012 | AdminEnquiry |
| `/admin/products` | Admin: Products | AdminProducts |
| `/admin/products/[id]` | Admin: Edit product | AdminProduct |
| `/` | Front page | Welcome |
| `/ask, and the chat window` | Ask AI: chat assistant | AiChat |
| `/products, with all filters` | Products with filters | Filters |
| `/admin/assistant` | Admin: AI assistant | AdminAssistant |

## Phase 2: customer accounts

| Route | Page | Design |
|---|---|---|
| `/login` | Log in | Login |
| `/account` | Account overview | Account |
| `/account/enquiries` | My enquiries | AccountEnquiries |
| `/account/lists` | Saved lists | AccountLists |
| `/account/profile` | Profile and addresses | AccountProfile |
| `/signup` | Sign up | Signup |
| `/forgot-password` | Forgot password | ForgotPassword |
| `/signup, step 2` | Sign up: phone | SignupPhone |
| `/signup, step 2 code` | Sign up: code | SignupCode |
| `/signup, step 3 business` | Sign up: business | SignupBusiness |
| `/signup, step 3 home` | Sign up: home | SignupHome |
| `/signup, step 3 farmer` | Sign up: farmer | SignupFarmer |
| `/signup, step 3 partner` | Sign up: partner | SignupDealer |
| `/signup, step 4` | Sign up: address | SignupAddress |
| `/signup, step 5` | Sign up: choices | SignupChoices |
| `/signup, done` | Sign up: done | SignupDone |
| `messages used in login and account` | Account messages | AccountStates |
| `/account/first-steps` | First steps | AccountWelcome |
| `/account/security` | Security | AccountSecurity |
| `/admin/new-accounts` | Admin: New accounts | AdminVerify |

## Phase 3: rates, farmers, support

| Route | Page | Design |
|---|---|---|
| `/rates` | Today’s rates | Rates |
| `/sell-your-crop` | Sell your crop | SellToUs |
| `/become-a-dealer` | Become a dealer | Partner |
| `/track` | Track enquiry | Track |
| `/calculators` | Calculators | Tools |
| `/delivery-areas` | Delivery areas | Delivery |
| `/help` | Help and questions | Help |
| `/admin/categories` | Admin: Categories | AdminCategories |
| `/admin/rates` | Admin: Rates | AdminRates |
| `/admin/crop-offers` | Admin: Crop offers | AdminFarmers |
| `/admin/dealers` | Admin: Dealers | AdminDealers |
| `/admin/customers` | Admin: Customers | AdminCustomers |
| `/admin/content` | Admin: Website content | AdminContent |
| `/admin/settings` | Admin: Team and settings | AdminSettings |
| `/solutions` | Solutions by buyer | Solutions |
| `/services` | Services | Services |
| `/quality` | Quality | Quality |
| `/support` | Complaint or return | Support |
| `/pay-safely` | Pay safely | SafeBuying |
| `/admin/complaints` | Admin: Complaints | AdminTickets |

## Phase 4: later

| Route | Page | Design |
|---|---|---|
| `/gallery` | People and godown | Gallery |
| `/guides` | Guides | Guides |
| `/guide-article` | Guide page | GuideArticle |
| `/account/quote` | Quotation | AccountQuote |
| `/admin/reports` | Admin: Reports | AdminReports |
| `/brands` | Brands | Brands |
| `/house-guide` | House guide | HouseGuide |
| `/crop-calendar` | Crop calendar | CropCalendar |
| `/offers` | Offers | Offers |
| `/reviews` | Reviews | Reviews |
| `/projects` | Completed supplies | Projects |
| `/news` | News | News |
| `/careers` | Careers | Careers |
| `/downloads` | Downloads | Downloads |
| `/compare` | Compare products | Compare |
| `/checkout` | Confirm order and pay | Checkout |
| `/account/orders` | My orders | AccountOrders |
| `/account/order` | Order and delivery | AccountOrder |
| `/account/payments` | Bills and payments | AccountPayments |
| `/account/support` | My complaints | AccountSupport |
| `/admin/orders` | Admin: Orders | AdminOrders |
| `/admin/dispatch` | Admin: Dispatch | AdminDispatch |
| `/admin/stock` | Admin: Stock | AdminStock |
| `/admin/payments` | Admin: Payments | AdminPayments |
| `/admin/reviews` | Admin: Reviews and offers | AdminReviews |
| `/admin/suppliers` | Admin: Suppliers and buying | AdminSuppliers |
| `/account/team` | People in my business | AccountTeam |

## Shared parts

| Part | Design |
|---|---|
| Header with menus | SiteHeader, MenuOpen |
| Footer | SiteFooter |
| Help button | HelpBox |
| Feature list | SiteMap |
