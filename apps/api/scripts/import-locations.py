import argparse
import csv
import re
import sqlite3
import sys
from pathlib import Path

LEVELS = ['state', 'lga', 'clan', 'community', 'ward', 'village']
REQUIRED = {'id', 'parent_id', 'level', 'canonical_name', 'canonical_code', 'verification_status', 'source_name', 'source_version'}
ID_RE = re.compile(r'^[0-9A-HJKMNP-TV-Z]{26}$')

def validate(path: Path) -> list[dict[str, str]]:
    with path.open(encoding='utf-8-sig', newline='') as stream:
        reader = csv.DictReader(stream)
        if not reader.fieldnames or not REQUIRED.issubset(reader.fieldnames):
            raise ValueError(f'missing columns: {sorted(REQUIRED - set(reader.fieldnames or []))}')
        rows = list(reader)
    seen_ids: set[str] = set(); seen_codes: set[str] = set(); seen_keys: set[tuple[str, str, str]] = set(); by_id: dict[str, dict[str, str]] = {}
    for line, row in enumerate(rows, 2):
        if not ID_RE.fullmatch(row['id']): raise ValueError(f'line {line}: id must be a 26-character ULID')
        if row['id'] in seen_ids: raise ValueError(f'line {line}: duplicate id {row["id"]}')
        if row['level'] not in LEVELS: raise ValueError(f'line {line}: invalid level')
        if row['verification_status'] not in {'unverified', 'verified'}: raise ValueError(f'line {line}: invalid verification_status')
        if not row['canonical_name'].strip() or not row['source_name'].strip(): raise ValueError(f'line {line}: name and source_name are required')
        code = row['canonical_code'].strip()
        if code and code in seen_codes: raise ValueError(f'line {line}: duplicate canonical_code {code}')
        if code: seen_codes.add(code)
        key = (row['parent_id'], row['level'], row['canonical_name'].strip().casefold())
        if key in seen_keys: raise ValueError(f'line {line}: duplicate location under same parent')
        seen_keys.add(key); seen_ids.add(row['id']); by_id[row['id']] = row
    for line, row in enumerate(rows, 2):
        parent = row['parent_id']
        expected = LEVELS.index(row['level']) - 1
        if expected < 0 and parent: raise ValueError(f'line {line}: state must not have parent')
        if expected >= 0:
            if parent not in by_id: raise ValueError(f'line {line}: missing parent {parent}')
            if LEVELS.index(by_id[parent]['level']) != expected: raise ValueError(f'line {line}: invalid hierarchy, {row["level"]} needs {LEVELS[expected]} parent')
    return rows

def import_rows(rows: list[dict[str, str]], db_path: Path) -> None:
    db = sqlite3.connect(db_path); db.execute('PRAGMA foreign_keys=ON')
    try:
        db.executemany('INSERT INTO locations(id,parent_id,level,canonical_name,canonical_code,verification_status,source_name,source_version,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)', [(r['id'], r['parent_id'] or None, r['level'], r['canonical_name'], r['canonical_code'] or None, r['verification_status'], r['source_name'], r['source_version']) for r in rows]); db.commit()
    except Exception: db.rollback(); raise
    finally: db.close()

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Validate and import canonical location hierarchy CSV into local SQLite/D1-compatible DB.')
    parser.add_argument('csv', type=Path); parser.add_argument('--db', type=Path, help='Local SQLite database file. Omit to validate only.')
    args = parser.parse_args()
    try:
        data = validate(args.csv)
        if args.db: import_rows(data, args.db)
        print(f'valid: {len(data)} locations; imported={bool(args.db)}; source labels are not verified by this tool')
    except (OSError, ValueError, sqlite3.Error) as error:
        print(f'invalid: {error}', file=sys.stderr); raise SystemExit(1)
