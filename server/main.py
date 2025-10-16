# Import the app instance from the api module
from api.api import app

# --- Main Execution Block ---

if __name__ == '__main__':
    # This block runs when the script is executed directly.
    # It starts the Flask development server.
    # host='0.0.0.0' makes the server accessible on your local network.
    # debug=True enables auto-reloading when you save changes.
    print("Starting Flask server...")
    app.run(host='0.0.0.0', port=5000, debug=True)