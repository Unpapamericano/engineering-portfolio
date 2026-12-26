"""Rebuild anonymized cohort counts from the original UCI zip."""
import hashlib
import sys
import zipfile
from pathlib import Path
import duckdb
import pandas as pd

HERE = Path(__file__).resolve().parent
SHA = '572e36277c2390fbfde10664750731e0a86f55e33470d91919085f0408e67bfb'


def load(path, db):
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA:
        raise ValueError('Unexpected archive checksum. Verify source before updating.')
    with zipfile.ZipFile(path) as archive:
        with pd.ExcelFile(archive.open('online_retail_II.xlsx'), engine='calamine') as book:
            for i, sheet in enumerate(book.sheet_names):
                frame = book.parse(sheet, usecols=['Customer ID', 'Invoice', 'InvoiceDate', 'Quantity', 'Price'],
                                   dtype={'Invoice': str, 'Customer ID': 'Int64'})
                print(sheet, len(frame), frame.InvoiceDate.min(), frame.InvoiceDate.max())
                db.execute(f"""CREATE TABLE sheet{i} AS
                    SELECT "Customer ID" AS customer, Invoice AS invoice,
                           InvoiceDate::TIMESTAMP AS ts, Quantity AS qty, Price AS price
                    FROM frame""")
    db.execute('CREATE VIEW transactions AS SELECT * FROM sheet0 UNION ALL SELECT * FROM sheet1')


if __name__ == '__main__':
    con = duckdb.connect()
    load(Path(sys.argv[1]), con)
    print(con.sql('SELECT count(*), count(*)-count(customer) AS missing_ids FROM transactions'))
    print(con.sql('SELECT count(*) FROM (SELECT DISTINCT invoice FROM sheet0 INTERSECT SELECT DISTINCT invoice FROM sheet1)'))
    result = con.sql((HERE / 'retention.sql').read_text())
    print(result)
    result.write_csv(str(HERE / 'cohorts.csv'), header=True)
