import serverless from "serverless-http";
import express from "express";
import cors from "cors";
import footfallRouter from "../../artifacts/api-server/src/routes/footfall";
import healthRouter from "../../artifacts/api-server/src/routes/health";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", healthRouter);
app.use("/api", footfallRouter);

export const handler = serverless(app);
