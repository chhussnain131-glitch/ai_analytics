import { Router } from "express";
import { db, footfallLogsTable } from "@workspace/db";
import { desc, sql, eq, gte } from "drizzle-orm";
import {
  GetFootfallLogsQueryParams,
  CreateFootfallLogBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/footfall/logs", async (req, res) => {
  const parsed = GetFootfallLogsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid query params" });
  }
  const { limit = 50, offset = 0 } = parsed.data;

  const logs = await db
    .select()
    .from(footfallLogsTable)
    .orderBy(desc(footfallLogsTable.detectedAt))
    .limit(limit)
    .offset(offset);

  return res.json(
    logs.map((l) => ({
      id: l.id,
      gender: l.gender,
      age: l.age,
      detectedAt: l.detectedAt.toISOString(),
    }))
  );
});

router.post("/footfall/logs", async (req, res) => {
  const parsed = CreateFootfallLogBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid body" });
  }
  const { gender, age } = parsed.data;

  const [inserted] = await db
    .insert(footfallLogsTable)
    .values({ gender, age })
    .returning();

  return res.status(201).json({
    id: inserted.id,
    gender: inserted.gender,
    age: inserted.age,
    detectedAt: inserted.detectedAt.toISOString(),
  });
});

router.get("/footfall/summary", async (req, res) => {
  const totalResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(footfallLogsTable);
  const total = totalResult[0]?.count ?? 0;

  const maleResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(footfallLogsTable)
    .where(eq(footfallLogsTable.gender, "male"));
  const maleCount = maleResult[0]?.count ?? 0;

  const femaleCount = total - maleCount;

  const avgResult = await db
    .select({ avg: sql<number | null>`avg(age)::float` })
    .from(footfallLogsTable);
  const averageAge = avgResult[0]?.avg ?? null;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(footfallLogsTable)
    .where(gte(footfallLogsTable.detectedAt, todayStart));
  const todayTotal = todayResult[0]?.count ?? 0;

  const malePercent = total > 0 ? Math.round((maleCount / total) * 100) : 0;
  const femalePercent = total > 0 ? 100 - malePercent : 0;

  return res.json({
    total,
    maleCount,
    femaleCount,
    malePercent,
    femalePercent,
    averageAge: averageAge !== null ? Math.round(averageAge) : null,
    todayTotal,
  });
});

router.get("/footfall/timeline", async (req, res) => {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const rows = await db
    .select({
      hour: sql<string>`to_char(date_trunc('hour', detected_at), 'HH24:MI')`,
      count: sql<number>`count(*)::int`,
      maleCount: sql<number>`sum(case when gender = 'male' then 1 else 0 end)::int`,
      femaleCount: sql<number>`sum(case when gender = 'female' then 1 else 0 end)::int`,
    })
    .from(footfallLogsTable)
    .where(gte(footfallLogsTable.detectedAt, since))
    .groupBy(sql`date_trunc('hour', detected_at)`)
    .orderBy(sql`date_trunc('hour', detected_at)`);

  return res.json(rows);
});

router.get("/footfall/age-groups", async (req, res) => {
  const groups = [
    { label: "0-17", min: 0, max: 17 },
    { label: "18-24", min: 18, max: 24 },
    { label: "25-34", min: 25, max: 34 },
    { label: "35-44", min: 35, max: 44 },
    { label: "45-54", min: 45, max: 54 },
    { label: "55-64", min: 55, max: 64 },
    { label: "65+", min: 65, max: 120 },
  ];

  const results = await Promise.all(
    groups.map(async (g) => {
      const rows = await db
        .select({
          count: sql<number>`count(*)::int`,
          maleCount: sql<number>`sum(case when gender = 'male' then 1 else 0 end)::int`,
          femaleCount: sql<number>`sum(case when gender = 'female' then 1 else 0 end)::int`,
        })
        .from(footfallLogsTable)
        .where(
          sql`age >= ${g.min} and age <= ${g.max}`
        );
      return {
        group: g.label,
        count: rows[0]?.count ?? 0,
        maleCount: rows[0]?.maleCount ?? 0,
        femaleCount: rows[0]?.femaleCount ?? 0,
      };
    })
  );

  return res.json(results);
});

export default router;
