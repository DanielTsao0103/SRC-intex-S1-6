import { registerNumbers } from './site-numbers.mjs';
import { actorId } from './database.mjs';

const validReference = value => typeof value === 'string' && value.trim() === value && value.length > 0 && value.length <= 128;

export function registerMeasurementTickers(router, { requireStaff, fail, wrap }, database) {
  registerNumbers(router, { requireStaff, fail, wrap }, database);
  router.get('/metrics/tickers', requireStaff({ roles: ['Admin'] }), wrap(async (_req, res) => {
    // Both aggregates come from the same statement snapshot. Keep numeric amounts exact.
    const { rows: [data] } = await database.query(`
      WITH calendar AS (
        SELECT (statement_timestamp() AT TIME ZONE 'Pacific/Guadalcanal')::date AS today
      ), receipts AS (
        SELECT currency_code, received_on, gross_amount, available_amount
        FROM src_course.gift_available_balance
        WHERE received_on <= (SELECT today FROM calendar)
      ), donation_totals AS (
        SELECT currency_code AS currency, sum(gross_amount)::text AS "grossAmount",
          sum(available_amount)::text AS "adjustedAmount"
        FROM receipts
        GROUP BY currency_code
      ), reporting_window AS (
        SELECT date_trunc('month', today::timestamp) AS current_month FROM calendar
      ), planning AS (
        -- Keep receipts and expenses independent. Joining transactions would multiply both sums.
        -- Require history reaching the first of the three closed months and activity in the window.
        SELECT currency_code AS currency,
          CASE WHEN min(received_on) < current_month - interval '2 months'
            THEN round(sum(gross_amount) FILTER (WHERE received_on >= current_month - interval '3 months'
              AND received_on < current_month) / 3, 2)::text END AS "projectedFunding",
          CASE WHEN min(paid_on) < current_month - interval '2 months'
            THEN round(sum(amount) FILTER (WHERE paid_on >= current_month - interval '3 months'
              AND paid_on < current_month) / 3, 2)::text END AS "monthlyCosts"
        FROM (
          SELECT currency_code, received_on, gross_amount, NULL::date AS paid_on, NULL::numeric AS amount FROM receipts
          UNION ALL
          SELECT currency_code, NULL, NULL, paid_on, amount FROM src_course.current_verified_expenditure
          WHERE paid_on <= (SELECT today FROM calendar)
        ) activity CROSS JOIN reporting_window
        GROUP BY currency_code, current_month
      ), months AS (
        SELECT generate_series(date_trunc('month', today::timestamp) - interval '5 months',
          date_trunc('month', today::timestamp), interval '1 month') AS start, today
        FROM calendar
      ), monthly AS (
        SELECT d.currency, to_char(m.start, 'YYYY-MM') AS month,
          coalesce(sum(r.gross_amount), 0)::text AS "grossAmount"
        FROM donation_totals d CROSS JOIN months m
        LEFT JOIN receipts r ON r.currency_code = d.currency AND r.received_on >= m.start
          AND r.received_on < m.start + interval '1 month' AND r.received_on <= m.today
        GROUP BY d.currency, m.start
      )
      SELECT statement_timestamp() AS "asOf",
        (SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.currency), '[]'::jsonb)
          FROM planning p) AS planning,
        (SELECT count(*)::text FROM src_course.inquiry i
          WHERE i.archived_at IS NULL AND EXISTS (
            SELECT 1 FROM src_course.inquiry_revision r WHERE r.inquiry_id=i.inquiry_id
          )) AS inquiries,
        (SELECT coalesce(jsonb_agg(to_jsonb(m) ORDER BY m.currency, m.month), '[]'::jsonb)
          FROM monthly m) AS monthly,
        (SELECT coalesce(jsonb_agg(to_jsonb(d) ORDER BY d.currency), '[]'::jsonb)
          FROM donation_totals d) AS donations`);
    res.set('Cache-Control', 'no-store').json({ data });
  }));

  router.get('/public/tickers', wrap(async (req, res) => {
    if (Object.keys(req.query).length) return fail(res, 400, 'invalid_ticker_query');
    const { rows: [data] } = await database.query(`
      WITH donation_totals AS (
        SELECT g.currency_code AS currency, sum(g.available_amount)::text AS amount
        FROM src_course.gift_available_balance g
        JOIN src_course.public_ticker_gift p USING (donation_id)
        WHERE p.included AND g.received_on <= (statement_timestamp() AT TIME ZONE 'Pacific/Guadalcanal')::date
        GROUP BY g.currency_code
      )
      SELECT
        (SELECT coalesce(jsonb_agg(to_jsonb(d) ORDER BY d.currency), '[]'::jsonb)
          FROM donation_totals d) AS donations,
        (SELECT jsonb_build_object('month', to_char(reporting_month, 'YYYY-MM'), 'lowerBound', lower_bound)
          FROM src_course.public_ticker_inquiry_month ORDER BY reporting_month DESC LIMIT 1) AS inquiries`);
    res.set('Cache-Control', 'public, max-age=60').json({ data });
  }));

  const publish = requireStaff({ roles: ['Admin'], write: true });
  router.post('/metrics/tickers/public/donations', publish, wrap(async (req, res) => {
    const { giftReference, included } = req.body ?? {};
    if (!validReference(giftReference) || typeof included !== 'boolean' || Object.keys(req.body).length !== 2)
      return fail(res, 422, 'invalid_ticker_gift');
    const changed = await database.transaction(async query => {
      const { rows: [gift] } = await query(`
        SELECT d.donation_id
        FROM src_course.donation d
        WHERE d.donation_ref=$1 AND (NOT $2::boolean OR EXISTS (
          SELECT 1 FROM src_course.current_verified_gifts g WHERE g.donation_id=d.donation_id
        ))`, [giftReference, included]);
      if (!gift) return false;
      const actor = await actorId(query, req.session.user);
      await query(`
        INSERT INTO src_course.public_ticker_gift(donation_id, included, changed_by)
        VALUES ($1,$2,$3)
        ON CONFLICT (donation_id) DO UPDATE SET included=excluded.included, changed_by=excluded.changed_by,
          changed_at=excluded.changed_at WHERE public_ticker_gift.included IS DISTINCT FROM excluded.included`,
      [gift.donation_id, included, actor]);
      return true;
    });
    if (!changed) return fail(res, 404, 'ticker_gift_unavailable');
    res.set('Cache-Control', 'no-store').json({ data: { included } });
  }));

  router.post('/metrics/tickers/public/inquiries', publish, wrap(async (req, res) => {
    const { month, inquiryReferences } = req.body ?? {};
    if (typeof month !== 'string' || !/^[1-9][0-9]{3}-(0[1-9]|1[0-2])$/.test(month) ||
        !Array.isArray(inquiryReferences) || inquiryReferences.length < 10 || inquiryReferences.length > 2000 ||
        !inquiryReferences.every(validReference) || new Set(inquiryReferences).size !== inquiryReferences.length ||
        Object.keys(req.body).length !== 2)
      return fail(res, 422, 'invalid_ticker_inquiry_cohort');
    const result = await database.transaction(async query => {
      const monthStart = month + '-01';
      const { rows: [cohort] } = await query(`
        SELECT ($1::date + interval '1 month 7 days') <=
          (statement_timestamp() AT TIME ZONE 'Pacific/Guadalcanal')::date AS closed,
          count(*)::int AS eligible, count(DISTINCT i.submitter_person_id)::int AS participants
        FROM src_course.inquiry i
        WHERE i.inquiry_ref=ANY($2::text[]) AND i.archived_at IS NULL
          AND (i.created_at AT TIME ZONE 'Pacific/Guadalcanal')::date >= $1::date
          AND (i.created_at AT TIME ZONE 'Pacific/Guadalcanal')::date < $1::date + interval '1 month'
          AND EXISTS (SELECT 1 FROM src_course.inquiry_revision r WHERE r.inquiry_id=i.inquiry_id)`,
      [monthStart, inquiryReferences]);
      if (!cohort.closed || cohort.eligible !== inquiryReferences.length || cohort.participants < 10)
        return { status: 422 };
      const actor = await actorId(query, req.session.user);
      const lowerBound = Math.floor(cohort.eligible / 5) * 5;
      const { rowCount } = await query(`
        INSERT INTO src_course.public_ticker_inquiry_month(reporting_month, lower_bound, published_by)
        VALUES ($1,$2,$3) ON CONFLICT (reporting_month) DO NOTHING`, [monthStart, lowerBound, actor]);
      return rowCount ? { status: 201, lowerBound } : { status: 409 };
    });
    if (result.status === 422) return fail(res, 422, 'invalid_ticker_inquiry_cohort');
    if (result.status === 409) return fail(res, 409, 'ticker_inquiry_month_published');
    res.status(201).set('Cache-Control', 'no-store').json({ data: { month, lowerBound: result.lowerBound } });
  }));
}
