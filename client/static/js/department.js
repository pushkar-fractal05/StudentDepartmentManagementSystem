async function loadDepartments() {

    const search = document.getElementById(
        "departmentSearch"
    ).value;
    const active = document.getElementById(
        "departmentActiveFilter"
    ).value;
    const table = document.getElementById("departmentTable");
    const params = new URLSearchParams();

    if (search) params.set("search", search);
    if (active) params.set("is_active", active);

    table.replaceChildren();

    const loadingRow = document.createElement("tr");
    const loadingCell = document.createElement("td");
    loadingCell.colSpan = 8;
    loadingCell.textContent = "Loading departments...";
    loadingRow.appendChild(loadingCell);
    table.appendChild(loadingRow);

    try {

        const data = getListResults(
            await apiRequest(
                `/departments/?${params.toString()}`
            )
        );

        table.replaceChildren();

        if (data.length === 0) {
            const emptyRow = document.createElement("tr");
            const emptyCell = document.createElement("td");
            emptyCell.colSpan = 8;
            emptyCell.textContent = "No departments found.";
            emptyRow.appendChild(emptyCell);
            table.appendChild(emptyRow);
            return;
        }

        data.forEach(department => {

            const row = document.createElement("tr");

            const values = [
                department.department_name,
                department.department_code,
                department.hod_name,
                department.email,
                department.contact_number,
                department.student_count
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value ?? "";

                row.appendChild(cell);

            });

            const statusCell = document.createElement("td");

            statusCell.appendChild(
                createStatusBadge(
                    department.is_active ? "Active" : "Inactive"
                )
            );

            row.appendChild(statusCell);

            const actions = document.createElement("td");

            const viewLink = document.createElement("a");

            viewLink.href = `/departments/edit/${department.id}/`;
            viewLink.textContent = "Edit";

            actions.appendChild(viewLink);

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteDepartment(department.id);
            });

            actions.appendChild(deleteButton);

            row.appendChild(actions);

            table.appendChild(row);

        });

    } catch (error) {

        table.replaceChildren();

        const errorRow = document.createElement("tr");
        const errorCell = document.createElement("td");
        errorCell.colSpan = 8;
        errorCell.textContent = "Unable to load departments.";
        errorRow.appendChild(errorCell);
        table.appendChild(errorRow);

        showMessage(
            "departmentMessage",
            "Unable to load departments. Check the API connection and try again.",
            false
        );

    }
}


async function deleteDepartment(id) {

    if (!confirm("Are you sure you want to delete this department?")) {
        return;
    }

    try {

        await apiRequest(`/departments/${id}/`, "DELETE");

        showMessage(
            "departmentMessage",
            "Department deleted successfully."
        );

        await loadDepartments();

    } catch (error) {

        showErrors("departmentMessage", error);

    }
}


document.addEventListener("DOMContentLoaded", loadDepartments);