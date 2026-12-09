// packages
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Utils
import authRoutes from './routes/auth.routes.js';
import { ApiError } from './utils/ApiError.js';
import { errorHandler } from './middlewares/errorHandler.middleware.js'
import { ApiResponse } from './utils/ApiResponse.js';

const app = express();
app.use(express.json({limit: "16kb"}));
app.use(cookieParser());
app.use(helmet());
app.use(cors({origin: ["http://localhost:5173"], credentials: true}));

app.get("/health", (_, res) => res.json(new ApiResponse(200, { status: "ok" })));

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });

// Auth Routes
app.use("/api/v1/auth", authRoutes);

app.use((req, res, next) => {
    next(new ApiError(404, "Route not found"));
})

app.use(errorHandler);

export { app }
