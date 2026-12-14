
from database.connection import engine
from sqlalchemy import text

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version()"))
        print("SUCCESS! PostgreSQL connected!")
        print(result.scalar())

except Exception as error:
    print("DATABASE CONNECTION FAILED!")
    print("Error:", error)
