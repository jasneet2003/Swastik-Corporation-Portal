# **App Name**: HydroLogix

## Core Features:

- Real-time Inventory Overview: Display a comprehensive list of all hydraulic products, showing their current stock levels, associated brands, and predefined minimum stock thresholds.
- Add New Product Entry: Enable users to seamlessly add new hydraulic products to the inventory, capturing essential details like name, brand, initial stock, and minimum threshold.
- Log Stock Transactions: Provide a simple interface to record 'IN' (stock received) or 'OUT' (stock dispatched) transactions for any product, including quantity moved and the relevant customer or supplier.
- Atomic Stock Adjustment: Implement Firestore Transactions or Batch Writes to atomically update product stock levels in conjunction with logging new transactions, ensuring data consistency.
- Comprehensive Transaction History: Present a detailed log of all past stock movements, displaying transaction type, quantity, affected product, party involved, and timestamp for auditing purposes.
- Low Stock Alerts: Visually highlight products in the inventory overview that have fallen below their configured minimum stock threshold, prompting reorder actions.
- AI Product Naming Assistant: An AI tool that suggests relevant product names or attribute categories when a user is adding new inventory items, based on a brief description provided.

## Style Guidelines:

- Primary accent color: A professional and stable mid-tone blue (#2E93DB), signifying precision and reliability.
- Background color: A very light, desaturated blue (#ECF2F5) providing a clean, airy canvas for data, visibly related to the primary hue but highly subtle.
- Secondary accent color: A vibrant, analogous greenish-cyan (#36DDBC) to draw attention to critical actions or highlight important status indicators, offering strong contrast.
- Body and headline font: 'Inter' (sans-serif) for its modern, highly legible, and objective aesthetic, ensuring clear readability across all devices for an inventory management tool.
- Utilize a consistent set of outline-style icons to represent product categories, stock actions (e.g., arrows for 'in'/'out'), and alerts, enhancing intuitive navigation.
- Employ a mobile-first responsive layout with clearly delineated sections for inventory display and transaction logging, featuring accessible action buttons and concise data tables.
- Incorporate subtle and quick animation feedback for user actions like transaction submission or data updates, minimizing distractions and enhancing perceived responsiveness.