const departmentForm = document.getElementById(
    "departmentForm"
);


async function loadDepartmentForEdit() {

    if (!DEPARTMENT_ID) return;

    showMessage("formMessage", "Loading department...");

    try {

        const department = await apiRequest(
            `/departments/${DEPARTMENT_ID}/`
        );

        Object.keys(department).forEach(field => {

            const input = departmentForm.elements[field];

            if (input) {

                input.value = department[field] ?? "";

            }

        });

        document.getElementById(
            "departmentHeading"
        ).textContent = "Edit Department";
        clearFormErrors("formMessage");

    } catch (error) {

        showMessage(
            "formMessage",
            "Unable to load department.",
            false
        );

    }
}


departmentForm.addEventListener("submit", async function(event) {

    event.preventDefault();
    clearFormErrors("formMessage");

    const submitButton = departmentForm.querySelector(
        'button[type="submit"]'
    );
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    const formData = new FormData(departmentForm);

    const data = Object.fromEntries(formData.entries());

    data.is_active = data.is_active === "true";

    const method = DEPARTMENT_ID ? "PUT" : "POST";

    const endpoint = DEPARTMENT_ID
        ? `/departments/${DEPARTMENT_ID}/`
        : "/departments/";

    try {

        await apiRequest(endpoint, method, data);

        showMessage(
            "formMessage",
            "Department saved successfully!"
        );

        setTimeout(() => {
            window.location.href = "/departments/";
        }, 1000);

    } catch (error) {

        showErrors("formMessage", error);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;

    }

});


document.addEventListener(
    "DOMContentLoaded",
    () => {
        document.getElementById("establishedDate").max =
            dateInputValue(new Date());
        loadDepartmentForEdit();
    }
);