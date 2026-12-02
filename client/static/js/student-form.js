const studentForm = document.getElementById(
    "studentForm"
);


async function loadActiveDepartments() {

    try {

        const departments = await apiRequest(
            "/departments/?is_active=true"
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

    } catch (error) {

        showMessage(
            "departmentNotice",
            "Unable to load departments.",
            false
        );

    }
}


async function loadStudentForEdit() {

    if (!STUDENT_ID) return;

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
            window.location.href = "/students/";
        }, 1000);

    } catch (error) {

        showErrors("formMessage", error);

    }

});


document.addEventListener("DOMContentLoaded", async () => {

    await loadActiveDepartments();

    await loadStudentForEdit();

});