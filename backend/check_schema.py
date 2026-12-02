import psycopg

URL = "postgresql://postgres:password@localhost:5432/service_ops"

with psycopg.connect(URL) as conn:
    with conn.cursor() as cur:
        cur.execute("""
            SELECT tablename FROM pg_tables
            WHERE schemaname='public' ORDER BY tablename
        """)
        print("TABLES:", [r[0] for r in cur.fetchall()])

        cur.execute("""
            SELECT tgname, tgrelid::regclass::text
            FROM pg_trigger
            WHERE NOT tgisinternal AND tgname LIKE 'trg_%'
            ORDER BY tgname
        """)
        print("TRIGGERS:", cur.fetchall())