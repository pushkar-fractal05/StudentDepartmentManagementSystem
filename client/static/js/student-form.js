const studentForm = document.getElementById(
    "studentForm"
);


async function loadActiveDepartments() {

    showMessage("departmentNotice", "Loading active departments...");

    try {

        const departments = getListResults(
            await apiRequest("/departments/?is_active=true")
        );

        const dropdown = document.getElementById(
            "departmentDropdown"
        );

        departments.forEach(department => {

            const option = document.createElement("option");

            option.value = department.id;
            option.textContent = department.department_name;

            dropdown.appendChild(option);

        });
        showMessage("departmentNotice", "");

    } catch (error) {

        showMessage(
            "departmentNotice",
            "Unable to load departments. Check the API connection and try again.",
            false
        );

    }
}


async function loadStudentForEdit() {

    if (!STUDENT_ID) return;

    showMessage("formMessage", "Loading student information...");

    try {

        const student = await apiRequest(
            `/students/${STUDENT_ID}/`
        );

        Object.keys(student).forEach(field => {

            const input = studentForm.elements[field];

            if (input) {
                input.value = student[field] ?? "";
            }

        });

        document.getElementById(
            "studentHeading"
        ).textContent = "Edit Student Profile";

        if (student.department) {

            const dropdown = document.getElementById(
                "departmentDropdown"
            );

            const exists = Array.from(dropdown.options).some(
                option => option.value == student.department
            );

            if (!exists) {

                const notice = document.getElementById(
                    "departmentNotice"
                );

                notice.textContent =
                    "The student's current department is inactive. " +
                    "Select an active department if you want to transfer.";

                const option = document.createElement("option");

                option.value = student.department;
                option.textContent =
                    `${student.department_name} (Inactive)`;

                dropdown.appendChild(option);

            }

            dropdown.value = student.department;

        }
        clearFormErrors("formMessage");

    } catch (error) {

        showMessage(
            "formMessage",
            "Unable to load student information.",
            false
        );

    }
}


studentForm.addEventListener("submit", async function(event) {

    event.preventDefault();
    clearFormErrors("formMessage");

    const submitButton = studentForm.querySelector(
        'button[type="submit"]'
    );
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    const formData = new FormData(studentForm);

    const data = Object.fromEntries(formData.entries());

    data.department = Number(data.department);

    const method = STUDENT_ID ? "PUT" : "POST";

    const endpoint = STUDENT_ID
        ? `/students/${STUDENT_ID}/`
        : "/students/";

    try {

        await apiRequest(endpoint, method, data);

        showMessage(
            "formMessage",
            "Student saved successfully!"
        );

        setTimeout(() => {
            window.location.href = STUDENT_ID
                ? `/students/${STUDENT_ID}/`
                : "/students/";
        }, 1000);

    } catch (error) {

        showErrors("formMessage", error);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;

    }

});


document.addEventListener("DOMContentLoaded", async () => {

    const today = new Date();
    const latestBirthDate = new Date(
        today.getFullYear() - 16,
        today.getMonth(),
        today.getDate()
    );

    document.getElementById("dateOfBirth").max =
        dateInputValue(latestBirthDate);
    document.getElementById("admissionDate").max =
        dateInputValue(today);

    await loadActiveDepartments();

    await loadStudentForEdit();

});