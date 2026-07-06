import os
import logging
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

# Load configuration from .env file
load_dotenv()

# Configure global application logging format and level
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask Application
app = Flask(__name__)

# Enable Cross-Origin Resource Sharing (CORS)
# In production, you should restrict origins to your specific frontend URL (e.g. CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}}))
CORS(app, resources={r"/*": {"origins": "*"}})

# Import routes Blueprint and register it with the application
from routes import api_bp
app.register_blueprint(api_bp)

# Global error handler for 404 (Not Found)
@app.errorhandler(404)
def resource_not_found(e):
    return {
        "error": "Not Found",
        "message": "The requested API endpoint or resource was not found."
    }, 404

# Global error handler for 405 (Method Not Allowed)
@app.errorhandler(405)
def method_not_allowed(e):
    return {
        "error": "Method Not Allowed",
        "message": "The HTTP method is not allowed for this endpoint."
    }, 405

# Global error handler for 500 (Internal Server Error)
@app.errorhandler(500)
def server_error(e):
    return {
        "error": "Internal Server Error",
        "message": "An unexpected error occurred on the server. Please try again later."
    }, 500

if __name__ == '__main__':
    # Retrieve host and port from environment or default to local development port
    host = os.getenv("HOST", "0.0.0.0")
    try:
        port = int(os.getenv("PORT", 5000))
    except ValueError:
        port = 5000

    # Determine if application should run in debug mode
    flask_env = os.getenv("FLASK_ENV", "development")
    debug_mode = (flask_env == "development" or os.getenv("FLASK_DEBUG") == "1")

    logger.info(f"Starting backend service on {host}:{port} in {'DEBUG' if debug_mode else 'PRODUCTION'} mode...")
    app.run(host=host, port=port, debug=debug_mode)
