export function registerMeasurementTickers(router, { requireStaff, wrap }, database) {
  router.get('/metrics/tickers', requireStaff({ roles: ['Admin'] }), wrap(async (_req, res) => {
    // Both aggregates come from the same statement snapshot. Keep numeric amounts exact.
    const { rows: [data] } = await database.query(`
      WITH donation_totals AS (
        SELECT currency_code AS currency, sum(gross_amount)::text AS "grossAmount",
          sum(available_amount)::text AS "adjustedAmount"
        FROM src_course.gift_available_balance
        GROUP BY currency_code
      )
      SELECT statement_timestamp() AS "asOf",
        (SELECT count(*)::text FROM src_course.inquiry i
          WHERE i.archived_at IS NULL AND EXISTS (
            SELECT 1 FROM src_course.inquiry_revision r WHERE r.inquiry_id=i.inquiry_id
          )) AS inquiries,
        (SELECT coalesce(jsonb_agg(to_jsonb(d) ORDER BY d.currency), '[]'::jsonb)
          FROM donation_totals d) AS donations`);
    res.set('Cache-Control', 'no-store').json({ data });
  }));
}
