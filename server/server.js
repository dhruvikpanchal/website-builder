import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './lib/auth';
import userRouter from './src/routes/user.route';
import projectRouter from './src/routes/projects.route';
const app = express();
// corsOptions
const corsOptions = {
    origin: process.env.TRUSTED_ORIGINS?.split(',') || [],
    credentials: true,
};
// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.all('/api/auth/{*any}', toNodeHandler(auth));
// Port
const port = process.env.PORT || 3000;
// Routes
app.use('/api/user', userRouter);
app.use('/api/project', projectRouter);
// Start Server
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
