import psycopg
URL = "postgresql://postgres:password@localhost:5432/service_ops"
with psycopg.connect(URL) as conn:
    with conn.cursor() as cur:
        cur.execute("SELECT typname FROM pg_type WHERE typname LIKE '%_enum' ORDER BY typname")
        print([r[0] for r in cur.fetchall()])