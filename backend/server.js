import express from "express";
import dotenv from "dotenv";
import cors from "cors";
const PORT = process.env.PORT || 5000;
dotenv.config();
const app = express();

import authRoutes from "./src/modules/auth/auth.routes.js";
import orgRoutes from "./src/modules/org/org.routes.js";
import usersRoute from "./src/modules/users/users.routes.js";
import customerRoute from "./src/modules/customers/customers.routes.js";
import productsRoute from "./src/modules/products/products.routes.js";
import invoicesRoute from "./src/modules/invoices/invoices.routes.js";
import quotationsRoute from "./src/modules/quotations/quotations.routes.js";
import challansRoute from "./src/modules/challans/challans.routes.js";
import reportsRoute from "./src/modules/reports/reports.route.js";
import accountsRoute from "./src/modules/accounts/accounts.router.js";
import systemRoute from "./src/modules/system/system.routes.js";

// Initialize cron jobs
import "./src/utils/cron.js";

import { globalLimiter } from "./src/middleware/rateLimiter.middleware.js";

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

app.use("/api/auth", authRoutes);

app.use(globalLimiter);

app.use("/api/org", orgRoutes);
app.use("/api/users", usersRoute);
app.use("/api/customers", customerRoute);
app.use("/api/products", productsRoute);
app.use("/api/invoices", invoicesRoute);
app.use("/api/quotations", quotationsRoute);
app.use("/api/challans", challansRoute);
app.use("/api/reports", reportsRoute);
app.use("/api/accounts", accountsRoute);
app.use("/api/system", systemRoute);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
