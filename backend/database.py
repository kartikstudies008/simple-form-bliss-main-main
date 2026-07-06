import os
import logging
import mysql.connector
from mysql.connector import pooling
from dotenv import load_dotenv

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# Extract database configurations from environment variables
DB_HOST = os.getenv("DB_HOST", "localhost")
try:
    DB_PORT = int(os.getenv("DB_PORT", 3306))
except ValueError:
    DB_PORT = 3306
DB_NAME = os.getenv("DB_NAME", "contact_db")
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")

# Initialize the connection pool variable
db_pool = None

def init_db_pool():
    """Initializes the MySQL connection pool."""
    global db_pool
    if db_pool is None:
        try:
            logger.info(f"Initializing MySQL connection pool (Host: {DB_HOST}, Port: {DB_PORT}, DB: {DB_NAME}, User: {DB_USER})...")
            db_pool = pooling.MySQLConnectionPool(
                pool_name="contact_pool",
                pool_size=5,
                pool_reset_mode='transaction',
                host=DB_HOST,
                port=DB_PORT,
                database=DB_NAME,
                user=DB_USER,
                password=DB_PASSWORD
            )
            logger.info("MySQL connection pool initialized successfully.")
        except mysql.connector.Error as err:
            logger.error(f"Error initializing connection pool: {err}")
            logger.error("Please ensure MySQL is running, the database exists, and the user credentials in .env are correct.")

def get_connection():
    """
    Get a connection from the pool.
    
    If the pool was not initialized successfully (e.g. database was offline on start),
    it will attempt to initialize it again.
    """
    global db_pool
    if db_pool is None:
        init_db_pool()
        
    if db_pool is None:
        raise mysql.connector.Error(
            msg="Database connection pool is not initialized. Please verify database settings."
        )
        
    try:
        return db_pool.get_connection()
    except mysql.connector.Error as err:
        logger.error(f"Failed to get database connection from pool: {err}")
        raise err

def check_db_health():
    """
    Performs a simple query to verify the database connection is alive.
    Returns True if healthy, False otherwise.
    """
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        cursor.fetchone()
        cursor.close()
        conn.close()
        return True
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
        return False
