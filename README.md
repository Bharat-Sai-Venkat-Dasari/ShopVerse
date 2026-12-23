# ShopVerse frontend

Open this extracted directory in a terminal. Use Node.js 22 and npm.

    npm ci
    npm run dev

Open the local URL printed by Vite. To see existing demo data, use the same browser profile, hostname and port as before. Stop any earlier Vite server first. Do not clear browser storage. The original storage keys and schema version are unchanged.

## Demo sign-in

- At /admin/login click Fill Demo Admin, then Enter Admin Console. The default account is admin@novacart.demo with password Admin@123.
- At /login click Use Demo Account, then Sign In. The default account is customer@novacart.demo with password Customer@123.
- At /register use an unused email and a unique 10-digit Indian mobile number. Use fictional details only.

Sign out to switch roles. Orders and accounts live in browser storage. This frontend demo has no secure server-side access control, real payments or external delivery service. A reset in Admin Settings erases local demo data.

## Check the repaired flows

1. Register a customer. Check My Account and My Orders. A fresh customer starts with no orders.
2. Choose a product, use Buy Now or add it to the cart and proceed to checkout. Save a demo address and confirm the simulated payment.
3. Open Track Order, refresh and open View Invoice. Print Invoice opens the browser dialog where Save as PDF is available. Existing orders are accessible from My Orders.
4. In Admin, check the catalog editors, product and variant stock adjustments, campaign and banner schedules, and notifications. Active products must be reassigned or archived before disabling their brand or seller. Promotions display selected products at their current prices. Use Coupons for checkout discounts.
5. For a pending return, approve it, receive the item and choose whether to restock. Complete the pending refund in Refunds and check order tracking. Refunds are simulated.

## Local checks

    npm test
    npm run lint
    npm run build
    npm run preview

The regression tests run in isolated jsdom storage. The archive omits node_modules and generated dist files. Vite may warn about bundle size and ESLint may report Fast Refresh warnings for context files.
