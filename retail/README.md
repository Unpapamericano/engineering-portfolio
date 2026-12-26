# Who buys again within 90 days?

[Open the interactive analysis](https://unpapamericano.github.io/engineering-portfolio/retail/) · [SQL](retention.sql) · [Monthly counts](cohorts.csv)

A growth team needs a baseline before evaluating a retention campaign. Across 21 complete monthly cohorts, 2,462 of 5,249 identified buyers placed another qualifying order within 90 days (46.9%). Removing December 2009 leaves 1,876 of 4,294 (43.7%). The first month alone contributes 955 buyers, including 586 who purchase again.

**Decision.** Request earlier customer history before setting a target for newly acquired buyers. Established customers can look new when the observation window opens. Removing one month tests sensitivity but cannot fix missing history. Seasonality and the wholesale mix could also affect the difference. A campaign evaluation would need separate exposure data and a comparison group.

## Measurement contract

- Input covers 1 December 2009 through 9 December 2011. The sheets contain 525,461 and 541,910 rows. The raw counts include overlapping records and 243,007 rows without a customer ID.
- Exclude unidentified lines, cancellation invoices (C prefix), nonpositive prices and nonpositive quantities. An order requires at least one qualifying line. Later refunds do not reverse the event.
- The sheets share 1,088 invoice numbers. Group by customer and invoice across both sheets and use the earliest qualifying timestamp. This rule assumes invoice numbers are stable within each buyer.
- Assign each buyer to the month of their first observed order. Count them once if another order occurs strictly later and at most 90 days later. Simultaneous purchases cannot establish a sequence.
- Only admit months whose next month starts at least 90 days before the last observation. August 2011 is the last eligible month. Pool counts before dividing to weight customers equally.

## Reproduce with Python 3.12

From this directory in a fresh virtual environment, run the following. The build checks the archive SHA-256 before parsing both sheets. Only aggregate counts go into the site.

```sh
python -m pip install -r requirements.txt
python -m unittest -v
curl.exe -fL https://archive.ics.uci.edu/static/public/502/online+retail+ii.zip -o source.zip
python build.py source.zip
git diff -- cohorts.csv
```

On Linux or macOS use curl in place of curl.exe. An unchanged CSV gives an empty diff. Run a local HTTP server from the repository root to preview the page at /retail/.

Source and data attribution: Daqing Chen (2012), [Online Retail II](https://doi.org/10.24432/C5CG6D), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The CSV aggregates filtered transactions by cohort. The repository code license does not replace the data license.
