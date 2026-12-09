"""
Attempt to restore data-only SQL backup directly into empty test database.
Documents the failure when DDL is missing.
"""
from sqlalchemy import create_engine, text
from app.config import settings

test_db_url = settings.DATABASE_URL.rsplit('/', 1)[0] + '/autoinspect_test'
test_engine = create_engine(test_db_url)

with open("autoinspect_backup_verified.sql", "r", encoding="utf-8") as f:
    sql_content = f.read()

print("Attempting direct restoration of autoinspect_backup_verified.sql on empty test database...")

with test_engine.connect() as conn:
    current_db = conn.execute(text("SELECT current_database();")).scalar()
    assert current_db == "autoinspect_test", f"SAFETY ABORT: Target is {current_db}, not autoinspect_test!"

    try:
        # Execute raw SQL statements
        # Since it's a multi-statement block with BEGIN/COMMIT, execute via raw psycopg
        raw_conn = conn.connection
        with raw_conn.cursor() as cur:
            cur.execute(sql_content)
        print("Restoration unexpectedly succeeded?!")
    except Exception as e:
        print("\nEXPECTED FAILURE DOCUMENTED:")
        print(f"Error Type: {type(e).__name__}")
        print(f"Error Message: {e}")

