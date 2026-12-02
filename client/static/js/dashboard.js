async function loadDashboard() {

    try {

        const data = await apiRequest(
            "/dashboard/summary/"
        );

        document.getElementById(
            "totalDepartments"
        ).textContent = data.total_departments;

        document.getElementById(
            "totalStudents"
        ).textContent = data.total_students;

        document.getElementById(
            "activeStudents"
        ).textContent = data.active_students;

        document.getElementById(
            "inactiveStudents"
        ).textContent = data.inactive_students;


        const table = document.getElementById(
            "departmentCounts"
        );

        table.replaceChildren();

        if (data.department_counts.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 3;
            cell.className = "empty-state";
            cell.textContent = "No departments yet. Add one to get started.";
            row.appendChild(cell);
            table.appendChild(row);
            return;
        }

        data.department_counts.forEach(department => {

            const row = document.createElement("tr");

            [
                department.department_name,
                department.department_code,
                department.student_count
            ].forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });

            table.appendChild(row);

        });

    } catch (error) {

        document.getElementById("departmentCounts").replaceChildren();
        showMessage("dashboardMessage", "Could not load your campus overview. Check the connection and try again.", false);

        console.error(error);

    }
}


document.addEventListener("DOMContentLoaded", loadDashboard);