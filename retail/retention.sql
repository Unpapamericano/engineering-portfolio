-- All dates use the workbook's local clock. Collapse lines and overlapping sheets.
WITH orders AS (
    SELECT customer, invoice, min(ts) AS purchased
    FROM transactions
    WHERE customer IS NOT NULL AND qty > 0 AND price > 0
      AND invoice NOT ILIKE 'C%'
    GROUP BY customer, invoice
), first_orders AS (
    SELECT customer, min(purchased) AS acquired
    FROM orders GROUP BY customer
), buyers AS (
    SELECT f.customer, date_trunc('month', acquired)::DATE AS cohort,
           bool_or(purchased > acquired AND purchased <= acquired + INTERVAL 90 DAY) AS repeated
    FROM first_orders f JOIN orders USING (customer)
    GROUP BY f.customer, acquired
)
SELECT cohort, count(*) AS eligible, count(*) FILTER (WHERE repeated) AS repeat_buyers
FROM buyers
-- Include only entire acquisition months with complete follow-up.
WHERE cohort + INTERVAL 1 MONTH + INTERVAL 90 DAY <= (SELECT max(ts) FROM transactions)
GROUP BY cohort ORDER BY cohort
