import re
import logging
from flask import Blueprint, request, jsonify
import mysql.connector
from database import get_connection

# Configure logging
logger = logging.getLogger(__name__)

# Create a Flask Blueprint to group all application API routes
api_bp = Blueprint('api', __name__)

# Basic regex for email formatting validation
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

@api_bp.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint to monitor API status.
    Returns 200 OK with status: OK.
    """
    return jsonify({"status": "OK"}), 200

@api_bp.route('/api/contact', methods=['POST'])
def submit_contact():
    """
    Contact submission endpoint.
    Validates form data and inserts it into the MySQL database.
    """
    # 1. Parse JSON payload and handle potential parsing errors
    data = request.get_json(silent=True)
    if data is None:
        return jsonify({
            "error": "Invalid JSON payload.",
            "message": "Request body must be valid JSON with Content-Type: application/json."
        }), 400

    # 2. Extract fields from the payload
    name = data.get("name")
    phone = data.get("phone")
    email = data.get("email")
    city = data.get("city")
    message = data.get("message")

    # 3. Field validation
    errors = {}
    
    # Helper validation function
    def is_empty(val):
        return val is None or not isinstance(val, str) or val.strip() == ""

    # Ensure required fields are not empty
    if is_empty(name):
        errors["name"] = "Name is required and cannot be empty."
        
    if is_empty(phone):
        errors["phone"] = "Phone is required and cannot be empty."
        
    if is_empty(email):
        errors["email"] = "Email is required and cannot be empty."
    elif not EMAIL_REGEX.match(email.strip()):
        errors["email"] = "Please enter a valid email address."
        
    if is_empty(city):
        errors["city"] = "City is required and cannot be empty."
        
    if is_empty(message):
        errors["message"] = "Message is required and cannot be empty."

    # If there are any validation errors, return a 400 Bad Request
    if errors:
        return jsonify({
            "error": "Validation error",
            "message": "One or more fields failed validation.",
            "details": errors
        }), 400

    # Clean strings by stripping unnecessary whitespace
    name = name.strip()
    phone = phone.strip()
    email = email.strip()
    city = city.strip()
    message = message.strip()

    # 4. Insert submission into MySQL database
    conn = None
    cursor = None
    try:
        # Get a connection from our connection pool in database.py
        conn = get_connection()
        cursor = conn.cursor()

        # Parameterized query to safely insert data and prevent SQL injection
        insert_query = """
            INSERT INTO contacts (name, phone, email, city, message)
            VALUES (%s, %s, %s, %s, %s)
        """
        insert_values = (name, phone, email, city, message)

        cursor.execute(insert_query, insert_values)
        conn.commit()

        # Capture the newly created row ID
        new_row_id = cursor.lastrowid
        logger.info(f"Successfully saved contact submission with ID: {new_row_id}")

        return jsonify({
            "message": "Contact message submitted successfully.",
            "id": new_row_id
        }), 201

    except mysql.connector.Error as db_err:
        logger.error(f"Database error during contact submission: {db_err}")
        return jsonify({
            "error": "Database error",
            "message": "Failed to save data to the database. Please verify the database schema and status.",
            "details": str(db_err)
        }), 500

    except Exception as err:
        logger.error(f"Unexpected error during contact submission: {err}")
        return jsonify({
            "error": "Internal server error",
            "message": "An unexpected error occurred while processing the submission."
        }), 500

    finally:
        # Ensure resource cleanup by closing cursor and returning connection to the pool
        if cursor:
            cursor.close()
        if conn:
            conn.close()
