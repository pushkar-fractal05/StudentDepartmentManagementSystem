async function loadDepartmentFilters() {

    try {

        const departments = await apiRequest(
            "/departments/?is_active=true"
        );

        const dropdown = document.getElementById(
            "departmentFilter"
        );

        departments.forEach(department => {

            const option = document.createElement("option");

            option.value = department.id;
            option.textContent = department.department_name;

            dropdown.appendChild(option);

        });

    } catch (error) {

        console.error(error);

    }
}


async function loadStudents() {

    const search = document.getElementById(
        "studentSearch"
    ).value;

    const department = document.getElementById(
        "departmentFilter"
    ).value;

    const status = document.getElementById(
        "statusFilter"
    ).value;

    const params = new URLSearchParams();

    if (search) params.append("search", search);

    if (department) params.append("department", department);

    if (status) params.append("status", status);

    try {

        const data = await apiRequest(
            `/students/?${params.toString()}`
        );

        const table = document.getElementById(
            "studentTable"
        );

        table.replaceChildren();

        data.forEach(student => {

            const row = document.createElement("tr");

            const values = [
                student.roll_number,
                `${student.first_name} ${student.last_name}`,
                student.email,
                student.phone_number,
                student.department_name,
                student.course_name,
                student.percentage,
                student.admission_date
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value ?? "";

                row.appendChild(cell);

            });

            const statusCell = document.createElement("td");

            statusCell.appendChild(
                createStatusBadge(student.student_status)
            );

            row.appendChild(statusCell);

            const actions = document.createElement("td");

            const edit = document.createElement("a");

            edit.href = `/students/${student.id}/`;
            edit.textContent = "Edit";

            actions.appendChild(edit);

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteStudent(student.id);
            });

            actions.appendChild(deleteButton);

            row.appendChild(actions);

            table.appendChild(row);

        });

    } catch (error) {

        showMessage(
            "studentMessage",
            "Unable to load students.",
            false
        );

    }
}


async function deleteStudent(id) {

    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {

        await apiRequest(`/students/${id}/`, "DELETE");

        showMessage(
            "studentMessage",
            "Student deleted successfully."
        );

        loadStudents();

    } catch (error) {

        showMessage(
            "studentMessage",
            "Unable to delete student.",
            false
        );

    }
}


document.addEventListener("DOMContentLoaded", () => {

    loadDepartmentFilters();

    loadStudents();

});