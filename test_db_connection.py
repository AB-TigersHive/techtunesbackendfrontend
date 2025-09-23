import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

db_url = os.getenv("DATABASE_URL")

print(f"Connecting to database: {db_url}")

conn = psycopg2.connect(db_url)
print("Connection successful!")
conn.close()
