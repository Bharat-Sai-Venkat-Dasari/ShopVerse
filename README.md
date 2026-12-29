ShopVerse – E-Commerce Web Application
Everything You Need, All in One Place.

ShopVerse is a responsive React storefront and admin dashboard with 320 demo products across 20 categories. Customers can compare products, place an order and track it through delivery. Administrators can manage the catalogue, adjust stock and process orders, returns and refunds.

Both interfaces use the same order and inventory records in the browser. For example, placing an order reduces available stock. When an administrator confirms that order, the customer can see the update in their tracking history.

Installation · Demo accounts · Try the order workflow · Testing
Frontend demo — Authentication, payments, refunds and delivery updates are simulated. Use fictional details only. No backend server, database setup or payment credentials are required.

Features
Customer module
- Register, sign in, update your profile and manage delivery addresses.
- Search with autocomplete, revisit recent searches and browse recently viewed products.
- Filter products by category, brand, price, rating and availability.
- Compare products, inspect specifications and select variants such as size, colour or storage.
- Save products to a wishlist, adjust cart quantities or use Buy Now for a single purchase.
- Apply eligible coupons and review delivery charges and the final total before checkout.
- Try simulated UPI, card, net banking, wallet or cash-on-delivery payments.
- View your order history, track status changes and print invoices or save them as PDFs.
- Cancel eligible orders, request returns, submit product reviews and raise support tickets.
Admin module
- Review sales trends, recent orders and low-stock alerts.
- Add, archive and restore products. Manage categories, subcategories, brands and sellers.
- Adjust stock for individual products and variants.
- View customer details and order counts.
- Confirm orders and update their status through packing, shipping and delivery.
- Approve or reject return requests, decide whether to restock returned items and complete simulated refunds.
- Create coupons, schedule promotions and manage homepage banners.
- Review customer feedback, update support tickets and manage notifications.
Product categories
Department	Categories
Technology	Smartphones, Laptops, Computers & Accessories, Electronics, Televisions
Fashion	Men's Fashion, Women's Fashion, Kids' Fashion, Footwear, Watches & Accessories
Home and daily essentials	Home Appliances, Home & Kitchen, Furniture, Grocery, Beauty & Personal Care
Leisure and travel	Sports & Fitness, Books & Stationery, Toys & Gaming, Automotive Accessories, Travel & Luggage
Technology stack
Technology	How ShopVerse uses it
React 18 and JSX	Reusable product cards, forms, account pages and dashboard components
JavaScript ES6+	Search, pricing, coupon validation, stock adjustments and order processing
HTML5, CSS3 and Bootstrap 5	Page structure, responsive grids, form controls, tables and print styles
React Router DOM	Client-side navigation and role-based route checks
Context API and React Hooks	Shared state for users, products, carts, inventory and orders
JSON, localStorage and sessionStorage	Initial catalogue, saved demo records and sign-in sessions
Recharts	Sales and catalogue charts
Lucide React and React Hot Toast	Interface icons and action feedback
Vite and npm	Development server, dependencies and production builds
Vitest, React Testing Library and jsdom	Automated tests in an isolated browser-like environment
ESLint	Code quality and React Hooks checks
Installation and setup
Install Node.js 22, npm and Git before starting.
1. Clone the repository
git clone https://github.com/Bharat-Sai-Venkat-Dasari/ShopVerse.git
cd ShopVerse
If you downloaded a ZIP, extract it and open a terminal in the folder containing package.json.
2. Install dependencies
npm ci
This installs the dependency versions recorded in package-lock.json.
3. Start the development server
npm run dev
Open the URL printed by Vite, usually http://localhost:5173. ShopVerse loads the sample catalogue and demo accounts automatically on first launch.
Demo accounts
Role	Sign-in route	Email	Demo password
Customer	/login	customer@novacart.demo	Customer@123
Administrator	/admin/login	admin@novacart.demo	Admin@123
Select Use Demo Account on the customer login page or Fill Demo Admin on the admin login page. Sign out before switching roles.

To try a new account, visit /register with an unused email and a unique 10-digit Indian mobile number. A new customer starts with an empty order history.
Application workflow
Follow one order from checkout to delivery
1. Sign in as a customer. Select a product, choose a variant and add it to the cart.
2. Proceed to checkout, select a delivery address and confirm a simulated payment. Note the order ID.
3. Open Track Order to check the first status. Open View Invoice and choose Print Invoice to print or save a PDF.
4. Sign out. In the same browser, sign in as the administrator and open Orders.
5. Find the order ID and change Order Placed to Confirmed.
6. Sign back in as the original customer. Open My Orders and select the order to see the updated timeline.
Try a return and refund
In the admin dashboard, open Returns and approve a pending request. Select Receive return and choose whether the item should go back into stock. Open Refunds to complete the simulated refund. The order history records the change.
Project structure
Path	Responsibility
public/images/	Product photos, category artwork, brand assets and promotional banners
src/main.jsx	Loads Bootstrap, custom styles and initial data, then mounts React
src/App.jsx	Connects providers, layouts and application routes
src/components/	Reusable navigation, product cards, home sections and shared controls
src/pages/customer/	Storefront, product details, cart and checkout
src/pages/auth/	Customer registration, login and admin sign-in
src/pages/account/	Customer profile, addresses, orders, invoices and support
src/pages/admin/	Dashboard, catalogue editors, inventory and order management
src/layouts/ and src/routes/	Shared page layouts and route access checks
src/context/ and src/hooks/	State providers and reusable hooks
src/services/	Pricing, payment simulation, order transitions, inventory and storage logic
src/data/	Product catalogue, category metadata and initial demo records
src/constants/ and src/utils/	Storage keys, order statuses, validators and formatting helpers
src/styles/	Storefront, dashboard, responsive and invoice print styles
src/tests/	Test setup and regression tests
vite.config.js	Vite build and Vitest configuration
Data storage
ShopVerse initializes the catalogue from JSON and saves changes in browser storage. React Context shares the current state across pages, while JavaScript services handle pricing, order transitions and inventory updates.
- LocalStorage keeps demo accounts, addresses, cart items, wishlists, orders, reviews and inventory changes across refreshes.
- SessionStorage supports temporary sign-in sessions.
- Order snapshots preserve the purchased items, prices and delivery address so later catalogue changes do not rewrite past invoices.
Use the same browser profile, hostname and port to revisit saved data. A different browser, device or port has separate storage. Frontend route checks demonstrate role-based navigation. Production use would require server-side authorization.
Reset warning — Resetting the demo database in Admin Settings removes locally created accounts, orders and changes, then restores the sample data.

Available scripts and testing
Command	Purpose
npm run dev	Start the local development server
npm test	Run the regression suite once
npm run test:watch	Rerun tests as files change
npm run lint	Check code with ESLint
npm run build	Generate the production bundle in dist/
npm run preview	Serve the production build locally after building
The 14 regression tests cover new account registration, order tracking, invoice rendering, order ownership checks and nine admin pages. The tests use isolated jsdom storage and leave your browser's demo data unchanged.
Future enhancements
- Build REST APIs with Python and FastAPI, backed by MySQL.
- Add server-side authentication and role-based authorization.
- Integrate a payment gateway with verified payment and refund updates.
- Connect delivery tracking to a logistics provider and send email notifications.
- Synchronize orders and inventory across devices.
- Expand automated testing to cover complete checkout and return workflows.
Developed by
Bharat Sai Venkat Dasari
B.Tech in Computer Science and Engineering · Aspiring Software Developer

GitHub profile · ShopVerse repository

Feedback and suggestions are welcome. If you find a bug, please include the page, steps to reproduce it and the result you expected.
