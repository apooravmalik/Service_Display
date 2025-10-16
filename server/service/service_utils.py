import psutil
import json # To demonstrate API-ready output

# --- Your Exception List ---
# Use a set for fast lookups. Add the "service names" you want to override.
EXCEPTION_LIST = {

}

def get_services_with_exceptions():
    """
    Retrieves a list of all Windows services and their status,
    applying the exception list logic and handling potential errors.

    Returns:
        list: A list of dictionaries, where each dictionary represents a service.
    """
    services_to_send = []
    # psutil.win_service_iter() is an iterator for all Windows services.
    for service in psutil.win_service_iter():
        try:
            # Instead of service.as_dict(), we get each attribute individually
            # to prevent crashes on services with missing or protected properties.
            current_name = service.name()
            current_status = service.status()
            display_name = service.display_name()

            # --- The Exception Logic ---
            # If the service's name is in our exception set, override its
            # status to "Running", regardless of its actual state.
            if current_name in EXCEPTION_LIST:
                final_status = "Running"
            else:
                final_status = current_status

            # Append the processed service data to our list.
            services_to_send.append({
                "name": current_name,
                "display_name": display_name,
                "status": final_status
            })
        except (psutil.NoSuchProcess, psutil.AccessDenied, OSError) as e:
            # This block catches errors for individual services.
            # It allows the loop to continue without crashing the entire app.
            try:
                # Try to get the service name for a more informative log message.
                service_name = service.name()
                print(f"Could not retrieve full info for service '{service_name}': {e}. Skipping.")
            except (psutil.NoSuchProcess, psutil.AccessDenied, OSError):
                print(f"Could not retrieve info for a service: {e}. Skipping.")
            continue # Move to the next service

    return services_to_send

if __name__ == "__main__":
    service_data = get_services_with_exceptions()
    # Convert the service data to JSON format for API readiness
    json_output = json.dumps(service_data, indent=2)
    print(json_output)