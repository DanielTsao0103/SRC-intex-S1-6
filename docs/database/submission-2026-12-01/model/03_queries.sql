SET search_path=src_course,public;
-- Totals stay at business/month grain; joining project links before summing would double them.
SELECT business_id,extract(year FROM report_month) report_year,currency_code,revenue_basis,count(*) months_received,sum(sales_amount) sales,
 sum(donation_amount) donations,sum(grant_amount) grants,
 max(employee_headcount) FILTER (WHERE extract(month FROM report_month)=12) year_end_headcount
FROM current_business_metrics GROUP BY business_id,extract(year FROM report_month),currency_code,revenue_basis;
-- Two sample months do not constitute a complete annual financial report. No December means NULL headcount.
SELECT work_class,sum(actual_minutes) approved_minutes FROM current_approved_work GROUP BY work_class;
SELECT donation_id,currency_code,gross_amount,fee_amount,adjustments,available_amount,reallocation_required FROM gift_available_balance;
SELECT b.batch_ref,e.external_employee_ref,r.work_date,r.actual_minutes,e.earning_code
FROM payroll_export_batch b JOIN payroll_export_item e USING(payroll_export_batch_id) JOIN work_revision r USING(work_revision_id);
