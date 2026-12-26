import unittest
from pathlib import Path
import duckdb

SQL = Path(__file__).with_name('retention.sql').read_text()


class Retention(unittest.TestCase):
    def measure(self, rows, end='2024-06-01'):
        with duckdb.connect() as db:
            db.execute('CREATE TABLE transactions(customer INT, invoice VARCHAR, ts TIMESTAMP, qty INT, price INT)')
            db.executemany('INSERT INTO transactions VALUES (?, ?, ?, ?, ?)',
                           [(1, 'A', '2024-01-01', 1, 1), (None, 'Z', end, 1, 1)] + rows)
            return [r[1:] for r in db.sql(SQL).fetchall()]

    def test_exactly_90_days(self):
        self.assertEqual(self.measure([(1, 'B', '2024-03-31', 1, 1)]), [(1, 1)])

    def test_91_days(self):
        self.assertEqual(self.measure([(1, 'B', '2024-04-01', 1, 1)]), [(1, 0)])

    def test_overlap_lines_and_ties(self):
        self.assertEqual(self.measure([(1, 'A', '2024-01-01', 1, 1)] * 2 +
                                      [(1, 'B', '2024-01-01', 4, 1)]), [(1, 0)])

    def test_exclusions(self):
        self.assertEqual(self.measure([(1, 'c1', '2024-01-03', 1, 1),
                                       (1, 'B', '2024-01-04', 1, 0),
                                       (1, 'D', '2024-01-05', -1, 1)]), [(1, 0)])

    def test_partial_month(self):
        self.assertEqual(self.measure([], '2024-04-30'), [])

    def test_multiple_orders(self):
        self.assertEqual(self.measure([(1, 'B', '2024-01-10', 1, 1),
                                       (1, 'C', '2024-01-20', 1, 1),
                                       (2, 'D', '2024-01-25', 1, 1)]), [(2, 1)])
