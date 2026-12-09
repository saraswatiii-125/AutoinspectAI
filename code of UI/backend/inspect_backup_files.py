"""
Inspect both backup files:
- autoinspect_backup_verified.sql
- autoinspect_backup_verified.json
"""
import os
import json

sql_path = "autoinspect_backup_verified.sql"
json_path = "autoinspect_backup_verified.json"

print("=" * 70)
print("1. INSPECTING BACKUP FILES")
print("=" * 70)

# SQL file inspection
sql_size = os.path.getsize(sql_path)
with open(sql_path, "r", encoding="utf-8") as f:
    sql_lines = f.readlines()

print(f"SQL File: {sql_path}")
print(f"  Size: {sql_size} bytes")
print(f"  Line count: {len(sql_lines)}")

# Check for DDL in SQL file
has_create_table = any("CREATE TABLE" in line.upper() for line in sql_lines)
has_alter_table = any("ALTER TABLE" in line.upper() for line in sql_lines)
has_create_index = any("CREATE INDEX" in line.upper() for line in sql_lines)
has_create_sequence = any("CREATE SEQUENCE" in line.upper() for line in sql_lines)
has_insert = any("INSERT INTO" in line.upper() for line in sql_lines)

print(f"  Contains CREATE TABLE: {has_create_table}")
print(f"  Contains ALTER TABLE: {has_alter_table}")
print(f"  Contains CREATE INDEX: {has_create_index}")
print(f"  Contains CREATE SEQUENCE: {has_create_sequence}")
print(f"  Contains INSERT INTO: {has_insert}")

insert_counts = {}
for line in sql_lines:
    if line.startswith("INSERT INTO"):
        parts = line.split('"')
        if len(parts) >= 2:
            tbl = parts[1]
            insert_counts[tbl] = insert_counts.get(tbl, 0) + 1

print("\nSQL File INSERT statement counts by table:")
for tbl, cnt in insert_counts.items():
    print(f"  - {tbl}: {cnt} rows")

# JSON file inspection
json_size = os.path.getsize(json_path)
with open(json_path, "r", encoding="utf-8") as f:
    json_data = json.load(f)

print(f"\nJSON File: {json_path}")
print(f"  Size: {json_size} bytes")
print(f"  Timestamp: {json_data.get('timestamp')}")
print(f"  Source host: {json_data.get('database_url_host')}")
print(f"  Tables exported: {list(json_data.get('tables', {}).keys())}")
print("\nJSON File record counts:")
for tbl, info in json_data.get("tables", {}).items():
    print(f"  - {tbl}: {info.get('count')} rows (Columns: {len(info.get('columns', []))})")

print("\n" + "=" * 70)
print("ANALYSIS OF BACKUP CLASSIFICATION:")
if not has_create_table:
    print("WARNING: autoinspect_backup_verified.sql is a DATA-ONLY export (INSERT statements).")
    print("It lacks DDL definitions: CREATE TABLE, CREATE INDEX, PRIMARY KEY, FOREIGN KEY, CHECK constraints.")
    print("Direct execution onto a bare database without existing tables will fail.")
print("=" * 70)

