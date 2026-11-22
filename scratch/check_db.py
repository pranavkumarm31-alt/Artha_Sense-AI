import psycopg
from psycopg.rows import dict_row

conn = psycopg.connect('postgresql://arthasense:cdf2c42289c8b2f671ad028367f6716a4ae24e54f58c3c8f@127.0.0.1:55432/arthasense', row_factory=dict_row)
cur = conn.cursor()

cur.execute("""
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'state_economic_observations';
""")
for r in cur.fetchall():
    print(r)
