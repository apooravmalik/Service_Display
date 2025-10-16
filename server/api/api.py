# server/api/api.py
# This file defines the Flask application and its API endpoints.

from flask import Flask, jsonify
from flask_cors import CORS

# Import the core service logic from your utils file
from service.service_utils import get_services_with_exceptions

# --- Flask App Initialization ---

# Create the Flask application instance.
app = Flask(__name__)

# Enable Cross-Origin Resource Sharing (CORS).
# This is crucial for allowing your React frontend (running on a different port)
# to make requests to this Flask backend.
CORS(app)


# --- API Endpoint ---

@app.route('/api/services', methods=['GET'])
def serve_services_data():
    """
    This is the API endpoint that the React frontend will call.
    It fetches the processed service data and returns it as a JSON response.
    """
    print("Request received at /api/services") # Log to console for debugging
    service_data = get_services_with_exceptions()
    # jsonify converts the Python list of dictionaries into a proper
    # JSON response with the correct headers.
    return jsonify(service_data)

