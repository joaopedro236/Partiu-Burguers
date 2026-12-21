
import os
from dotenv import load_dotenv
from psycopg2.pool import ThreadedConnectionPool

load_dotenv(encoding="utf-8")

pool_Order = None


def get_pool_Order():
    global pool_Order

    if pool_Order is None:
        pool_Order = ThreadedConnectionPool(
            minconn=1,
            maxconn=7,
            host=os.getenv("db_host_Order"),
            port=os.getenv("db_post_Order"),
            dbname=os.getenv("db_database_Order"),
            user=os.getenv("db_user_Order"),
            password=os.getenv("db_password_Order"),
            sslmode="require",
        )

    return pool_Order


def connect_database_Order():
    conn = get_pool_Order().getconn()

    try:
        cursor = conn.cursor()
        return conn, cursor
    except Exception:
        get_pool_Order().putconn(conn, close=True)
        raise


def close_database_Order(conn):
    if conn is not None:
        get_pool_Order().putconn(conn)
