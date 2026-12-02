async function loadDepartments() {

    const search = document.getElementById(
        "departmentSearch"
    ).value;

    try {

        const data = await apiRequest(
            `/departments/?search=${encodeURIComponent(search)}`
        );

        const table = document.getElementById(
            "departmentTable"
        );

        table.replaceChildren();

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

        showMessage(
            "departmentMessage",
            "Unable to load departments.",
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

        loadDepartments();

    } catch (error) {

        showErrors("departmentMessage", error);

    }
}


document.addEventListener("DOMContentLoaded", loadDepartments);