function setProfileText(id, value) {
    document.getElementById(id).textContent = value || "Not provided";
}


function formatProfileDate(value, includeTime = false) {
    if (!value) return "Not provided";

    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value)
        ? `${value}T00:00:00`
        : value);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        ...(includeTime ? { timeStyle: "short" } : {})
    }).format(date);
}


async function loadStudentProfile() {
    const message = document.getElementById("profileMessage");

    try {
        const student = await apiRequest(`/students/${STUDENT_ID}/`);
        const fullName = `${student.first_name} ${student.last_name}`.trim();
        const initials = [student.first_name, student.last_name]
            .filter(Boolean)
            .map(name => name.trim().charAt(0))
            .join("")
            .toUpperCase();

        setProfileText("profileName", fullName);
        setProfileText("profileRollNumber", `Roll number: ${student.roll_number}`);
        setProfileText("profileCourse", student.course_name);
        setProfileText("profileCourseDetail", student.course_name);
        setProfileText("profileEmail", student.email);
        setProfileText("profilePhone", student.phone_number);
        setProfileText("profileDateOfBirth", formatProfileDate(student.date_of_birth));
        setProfileText("profileGender", student.gender);
        setProfileText("profileAddress", student.address);
        setProfileText("profileDepartment", student.department_name);
        setProfileText("profileDepartmentMark", student.department_name
            ? student.department_name.slice(0, 2).toUpperCase()
            : "—");
        setProfileText("profilePercentage", student.percentage == null
            ? ""
            : `${student.percentage}%`);
        setProfileText("profileAdmissionDate", formatProfileDate(student.admission_date));
        setProfileText("profileCreatedAt", formatProfileDate(student.created_at, true));

        const avatar = document.getElementById("profileAvatar");
        avatar.textContent = initials || "?";

        const email = document.getElementById("profileEmail");
        if (student.email) email.href = `mailto:${student.email}`;
        else email.removeAttribute("href");

        const phone = document.getElementById("profilePhone");
        if (student.phone_number) phone.href = `tel:${student.phone_number}`;
        else phone.removeAttribute("href");

        const status = document.getElementById("profileStatus");
        status.textContent = student.student_status || "Unknown";
        status.className = `status ${String(student.student_status || "").toLowerCase()}`;

        document.getElementById("editStudentLink").href =
            `/students/${STUDENT_ID}/edit/`;
        document.getElementById("studentProfile").hidden = false;
        message.replaceChildren();
        message.classList.remove("message-error");
    } catch (error) {
        message.classList.add("message-error");
        message.textContent = error?.detail || error?.error ||
            "Could not load this student. They may have been removed.";
    }
}


document.addEventListener("DOMContentLoaded", loadStudentProfile);
