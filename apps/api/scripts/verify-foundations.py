import sqlite3
import csv
import tempfile
import unittest
from pathlib import Path
from importlib.util import spec_from_file_location, module_from_spec

ROOT = Path(__file__).resolve().parents[3]
MIGRATIONS = ROOT / 'apps' / 'api' / 'migrations' / 'phase0'
IMPORT_SPEC = spec_from_file_location('location_importer', ROOT / 'apps' / 'api' / 'scripts' / 'import-locations.py')
IMPORTER = module_from_spec(IMPORT_SPEC)
IMPORT_SPEC.loader.exec_module(IMPORTER)

class FoundationSchemaTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(':memory:')
        self.db.execute('PRAGMA foreign_keys=ON')
        for migration in sorted(MIGRATIONS.glob('*.sql')):
            self.db.executescript(migration.read_text(encoding='utf-8'))

    def tearDown(self): self.db.close()

    def test_migrations_apply_to_empty_database_without_seed_records(self):
        tables = {row[0] for row in self.db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        self.assertTrue({'users','agents','farmers','locations','consents','audit_events','outbox','integration_events','idempotency_keys'} <= tables)
        self.assertEqual(self.db.execute('SELECT COUNT(*) FROM users').fetchone()[0], 0)
        self.assertEqual(self.db.execute('SELECT COUNT(*) FROM locations').fetchone()[0], 0)

    def test_audit_and_outbox_roll_back_with_failed_state_change(self):
        self.db.execute("INSERT INTO users(id,role,phone_e164,status,created_at,updated_at) VALUES('01ARZ3NDEKTSV4RRFFQ69G5FAV','hq_ops','+15550000001','active','2026-12-22T00:00:00Z','2026-12-22T00:00:00Z')")
        self.db.execute("CREATE TRIGGER reject_test_outbox BEFORE INSERT ON outbox BEGIN SELECT RAISE(ABORT,'forced transaction failure'); END")
        self.db.commit()
        try:
            self.db.execute('BEGIN')
            self.db.execute("UPDATE users SET status='disabled',version=version+1 WHERE id='01ARZ3NDEKTSV4RRFFQ69G5FAV'")
            self.db.execute("INSERT INTO audit_events(id,actor_user_id,action,entity_type,entity_id,request_id,created_at) VALUES('01ARZ3NDEKTSV4RRFFQ69G5FAW','01ARZ3NDEKTSV4RRFFQ69G5FAV','user.disabled','user','01ARZ3NDEKTSV4RRFFQ69G5FAV','request-test','2026-12-22T00:00:00Z')")
            self.db.execute("INSERT INTO outbox(id,event_type,entity_type,entity_id,payload_ref,created_at,updated_at) VALUES('01ARZ3NDEKTSV4RRFFQ69G5FAX','user.disabled','user','01ARZ3NDEKTSV4RRFFQ69G5FAV','d1:test','2026-12-22T00:00:00Z','2026-12-22T00:00:00Z')")
            self.db.commit()
        except sqlite3.Error:
            self.db.rollback()
        self.assertEqual(self.db.execute("SELECT status FROM users WHERE id='01ARZ3NDEKTSV4RRFFQ69G5FAV'").fetchone()[0], 'active')
        self.assertEqual(self.db.execute('SELECT COUNT(*) FROM audit_events').fetchone()[0], 0)
        self.assertEqual(self.db.execute('SELECT COUNT(*) FROM outbox').fetchone()[0], 0)

    def test_audit_events_are_append_only(self):
        self.db.execute("INSERT INTO audit_events(id,action,entity_type,entity_id,request_id,created_at) VALUES('01ARZ3NDEKTSV4RRFFQ69G5FAV','a','x','y','r','2026-12-22T00:00:00Z')")
        with self.assertRaises(sqlite3.IntegrityError): self.db.execute("UPDATE audit_events SET action='changed' WHERE id='01ARZ3NDEKTSV4RRFFQ69G5FAV'")
        with self.assertRaises(sqlite3.IntegrityError): self.db.execute("DELETE FROM audit_events WHERE id='01ARZ3NDEKTSV4RRFFQ69G5FAV'")

    def test_location_importer_rejects_duplicate_codes_and_orphans(self):
        valid = (ROOT / 'data' / 'locations' / 'sample-unverified.csv').read_text(encoding='utf-8')
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / 'bad.csv'
            path.write_text(valid.replace('SYNTHETIC-LGA-01','SYNTHETIC-NG-01',1), encoding='utf-8')
            with self.assertRaisesRegex(ValueError, 'duplicate canonical_code'):
                IMPORTER.validate(path)
            path.write_text(valid.replace('01KFV000000000000000000006,01KFV000000000000000000005,village','01KFV000000000000000000006,01KFV000000000000000000099,village'), encoding='utf-8')
            with self.assertRaisesRegex(ValueError, 'missing parent'):
                IMPORTER.validate(path)

if __name__ == '__main__': unittest.main(verbosity=2)
