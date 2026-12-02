async function loadDepartmentFilters() {

    try {

        const departments = getListResults(
            await apiRequest("/departments/?is_active=true")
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

        showMessage(
            "studentMessage",
            "Unable to load department filters. Check the API connection and try again.",
            false
        );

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
    const table = document.getElementById("studentTable");

    const params = new URLSearchParams();

    if (search) params.append("search", search);

    if (department) params.append("department", department);

    if (status) params.append("status", status);

    table.replaceChildren();

    const loadingRow = document.createElement("tr");
    const loadingCell = document.createElement("td");
    loadingCell.colSpan = 10;
    loadingCell.textContent = "Loading students...";
    loadingRow.appendChild(loadingCell);
    table.appendChild(loadingRow);

    try {

        const data = getListResults(
            await apiRequest(`/students/?${params.toString()}`)
        );

        table.replaceChildren();

        if (data.length === 0) {
            const emptyRow = document.createElement("tr");
            const emptyCell = document.createElement("td");
            emptyCell.colSpan = 10;
            emptyCell.textContent = "No students found.";
            emptyRow.appendChild(emptyCell);
            table.appendChild(emptyRow);
            return;
        }

        data.forEach(student => {

            const row = document.createElement("tr");

            const values = [
                `${student.first_name} ${student.last_name}`,
                student.roll_number,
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
            edit.textContent = "View profile";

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

        table.replaceChildren();

        const errorRow = document.createElement("tr");
        const errorCell = document.createElement("td");
        errorCell.colSpan = 10;
        errorCell.textContent = "Unable to load students.";
        errorRow.appendChild(errorCell);
        table.appendChild(errorRow);

        showMessage(
            "studentMessage",
            "Unable to load students. Check the API connection and try again.",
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

        await loadStudents();

    } catch (error) {

        showErrors("studentMessage", error);

    }
}


document.addEventListener("DOMContentLoaded", () => {

    loadDepartmentFilters();

    loadStudents();

});