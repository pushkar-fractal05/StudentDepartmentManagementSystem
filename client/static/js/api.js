const API_BASE = "http://127.0.0.1:8000/api";


async function apiRequest(endpoint, method = "GET", data = null) {

    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    try {

        const response = await fetch(
            `${API_BASE}${endpoint}`,
            options
        );

        const text = await response.text();

        let result = null;

        if (text) {
            try {
                result = JSON.parse(text);
            } catch {
                throw new Error("Unexpected response from server.");
            }
        }

        if (!response.ok) {
            throw result || {
                error: "Something went wrong."
            };
        }

        return result;

    } catch (error) {

        if (error instanceof TypeError) {
            throw {
                error: "Unable to connect to the server. Please try again."
            };
        }

        throw error;
    }
}


function showMessage(elementId, message, success = true) {

    const element = document.getElementById(elementId);

    if (!element) return;

    element.textContent = message;

    element.style.color = success ? "green" : "red";
}


function showErrors(elementId, errors) {

    const element = document.getElementById(elementId);

    if (!element) return;

    element.replaceChildren();

    const heading = document.createElement("p");
    heading.textContent = "Please correct the following errors:";
    element.appendChild(heading);

    Object.entries(errors).forEach(([field, messages]) => {

        const line = document.createElement("p");

        const message = Array.isArray(messages)
            ? messages.join(", ")
            : typeof messages === "object"
                ? JSON.stringify(messages)
                : messages;

        line.textContent = `${field}: ${message}`;

        element.appendChild(line);

    });
}


function createStatusBadge(status) {

    const badge = document.createElement("span");

    badge.textContent = status;
    badge.className = "status";

    if (status === "Active") {
        badge.classList.add("active");
    } else if (status === "Inactive") {
        badge.classList.add("inactive");
    } else if (status === "Graduated") {
        badge.classList.add("graduated");
    }

    return badge;
}