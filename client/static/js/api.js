const API_BASE = (
    document.querySelector('meta[name="api-base-url"]')?.content ||
    "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");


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

function getListResults(response) {

    if (Array.isArray(response)) {
        return response;
    }

    if (response && Array.isArray(response.results)) {
        return response.results;
    }

    throw new Error("Unexpected list response from server.");
}

function dateInputValue(date) {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function clearFormErrors(elementId) {

    const messageElement = document.getElementById(elementId);

    if (!messageElement) return;

    messageElement.replaceChildren();

    const form = messageElement.previousElementSibling;

    if (!(form instanceof HTMLFormElement)) return;

    form.querySelectorAll(".field-error").forEach(error => error.remove());
    form.querySelectorAll('[aria-invalid="true"]').forEach(control => {
        control.removeAttribute("aria-invalid");
    });
}


function showErrors(elementId, errors) {

    const element = document.getElementById(elementId);

    if (!element) return;

    element.replaceChildren();

    const form = element.previousElementSibling instanceof HTMLFormElement
        ? element.previousElementSibling
        : null;

    if (form) {
        form.querySelectorAll(".field-error").forEach(error => error.remove());
        form.querySelectorAll('[aria-invalid="true"]').forEach(control => {
            control.removeAttribute("aria-invalid");
        });
    }

    const heading = document.createElement("p");
    heading.textContent = "Please correct the following errors:";
    element.appendChild(heading);

    Object.entries(errors).forEach(([field, messages]) => {

        const line = document.createElement("p");

        const message = Array.isArray(messages)
            ? messages.join(", ")
            : messages && typeof messages === "object"
                ? JSON.stringify(messages)
                : messages;

        line.textContent = `${field}: ${message}`;

        element.appendChild(line);

        if (form) {
            const control = Array.from(form.elements).find(
                item => item.name === field
            );

            if (control instanceof HTMLElement) {
                const fieldError = document.createElement("p");
                fieldError.className = "field-error";
                fieldError.textContent = String(message);
                control.setAttribute("aria-invalid", "true");
                control.insertAdjacentElement("afterend", fieldError);
            }
        }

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