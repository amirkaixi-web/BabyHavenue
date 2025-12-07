README - Baby Havenue static site (front-end only)
----------------------------------------------------
What's included:
- index.html -> Public website (Home, Products, Order, Reviews, Contact)
- admin.html -> Admin panel (password-protected on the front-end)
- styles.css -> Styling
- app.js -> Front-end logic for public pages (products, orders, reviews)
- admin.js -> Admin logic to add/edit/delete products, approve/delete reviews, view orders/messages
- No backend included. Data persistence is implemented with browser localStorage.

Important notes & where to configure:
1) Admin password: [REDACTED] (the project currently stores a value in `admin.js`; do NOT store secrets in frontend).
2) Email/WhatsApp: Email is amirhosen38@gmail.com and WhatsApp +8801305260131 (already in the pages).
3) Sending emails: Replace 'YOUR_ORDER_ENDPOINT' and 'YOUR_CONTACT_ENDPOINT' in app.js with your Formspree/EmailJS endpoints or your server endpoint so that form submissions send emails.
   - Example Formspree: fetch('https://formspree.io/f/yourid', {method:'POST', body: JSON.stringify(order)})
4) Centralized admin across devices: To make the admin panel truly centralized (so orders/messages/reviews/products are visible on any device), you must use a backend or service (Firebase, Supabase, a simple server with a database, etc.). This project uses localStorage so data lives in the browser where the admin uses the panel.
5) To run locally: unzip and open index.html in the browser (or serve via Live Server in VS Code).
6) To reset all data in localStorage for this site, open browser console and run:
   localStorage.removeItem('bh_products'); localStorage.removeItem('bh_orders'); localStorage.removeItem('bh_reviews'); localStorage.removeItem('bh_messages');

If you want, I can:
- Help integrate Formspree/EmailJS or provide a simple Firebase example for central storage.
- Expand admin security by adding a minimal backend for authentication.

