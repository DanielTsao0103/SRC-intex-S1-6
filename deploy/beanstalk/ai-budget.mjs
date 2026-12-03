// Both staff requests and background attempts share this database-wide budget.
export const lockAiBudget=query=>query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',['ai-monthly-budget']);
export async function readAiBudget(query) {
  const {rows:[clock]}=await query(`SELECT clock_timestamp() AS now,
    to_char(clock_timestamp() AT TIME ZONE 'UTC','YYYY-MM') AS month,
    date_trunc('month',clock_timestamp() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' AS month_start,
    (date_trunc('month',clock_timestamp() AT TIME ZONE 'UTC') + interval '1 month') AT TIME ZONE 'UTC' AS next_month`);
  const {rows:[usage]}=await query(`SELECT coalesce(sum(CASE
    WHEN run_ref LIKE 'AI-AUTO-%' THEN CASE WHEN output_text::jsonb #>> '{automation,budgetMonth}'=$1
      THEN coalesce((output_text::jsonb #>> '{automation,attemptsThisMonth}')::int,0) ELSE 0 END
    WHEN provider<>'manual' AND created_at >= $2 THEN 1 ELSE 0 END),0)::int AS total
    FROM src_course.ai_run`,[clock.month,clock.month_start]);
  return {...clock,total:usage.total};
}
