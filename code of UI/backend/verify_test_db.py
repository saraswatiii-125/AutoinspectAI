from sqlalchemy import create_engine, text
from app.config import settings

test_db_url = settings.DATABASE_URL.rsplit('/', 1)[0] + '/autoinspect_test'
test_engine = create_engine(test_db_url)

with test_engine.connect() as conn:
    current_db = conn.execute(text("SELECT current_database();")).scalar()
    print("Connected successfully! current_database():", current_db)
    assert current_db == "autoinspect_test", "Safety check failed: connected database is not autoinspect_test!"
    tables = conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';")).fetchall()
    print("Tables in autoinspect_test public schema:", [t[0] for t in tables])

