-- SQLite-compatible query. Supply two tables with the columns used below.
-- cohort: one eligible buyer per scenario, segment and period. complete=1 means
-- both sources cover that buyer and absence of an event can be interpreted as zero.
-- signals: dated observations assigned to the matching period before aggregation.
-- signal is 'A' or 'B' as defined on the scenario card. Use pseudonymous buyer keys.
WITH eligible AS (
  SELECT DISTINCT scenario, segment, period, buyer_id
  FROM cohort
  WHERE complete = 1 AND buyer_id IS NOT NULL
), buyer_flags AS (
  SELECT c.scenario, c.segment, c.period, c.buyer_id,
         MAX(CASE WHEN s.signal = 'A' THEN 1 ELSE 0 END) AS a,
         MAX(CASE WHEN s.signal = 'B' THEN 1 ELSE 0 END) AS b
  FROM eligible AS c
  LEFT JOIN signals AS s
    ON s.scenario = c.scenario AND s.segment = c.segment
   AND s.period = c.period AND s.buyer_id = c.buyer_id
  GROUP BY c.scenario, c.segment, c.period, c.buyer_id
)
SELECT scenario, segment, period, COUNT(*) AS buyers,
       SUM(a) AS buyers_with_a, SUM(b) AS buyers_with_b,
       SUM(a * b) AS buyers_with_both
FROM buyer_flags
GROUP BY scenario, segment, period
ORDER BY scenario, segment, period;
