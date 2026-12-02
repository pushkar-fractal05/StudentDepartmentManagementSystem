from datetime import date, timedelta

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from departments.models import Department
from .models import Student


class StudentApiTests(APITestCase):
    def create_department(self, **overrides):
        data = {
            "department_name": "Computer Science",
            "department_code": "CS",
            "description": "",
            "hod_name": "Ada Lovelace",
            "email": "cs@example.com",
            "contact_number": "0123456789",
            "established_date": date.today() - timedelta(days=365),
            "is_active": True,
        }
        data.update(overrides)
        return Department.objects.create(**data)

    def create_student(self, department, **overrides):
        data = {
            "roll_number": "CS001",
            "first_name": "Grace",
            "last_name": "Hopper",
            "email": "grace@example.com",
            "phone_number": "9876543210",
            "date_of_birth": date.today() - timedelta(days=365 * 30),
            "gender": "Female",
            "address": "123 Example Street",
            "admission_date": date.today(),
            "course_name": "Computer Science",
            "percentage": "90.00",
            "department": department.id,
        }
        data.update(overrides)
        return self.client.post(reverse("student-list"), data, format="json")

    def test_create_retrieve_partial_update_and_delete_student(self):
        department = self.create_department()

        response = self.create_student(department)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        student_id = response.data["id"]
        self.assertEqual(response.data["department_name"], "Computer Science")

        response = self.client.get(
            reverse("student-detail", args=[student_id])
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        response = self.client.patch(
            reverse("student-detail", args=[student_id]),
            {"student_status": "Graduated"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["student_status"], "Graduated")

        response = self.client.delete(
            reverse("student-detail", args=[student_id])
        )
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_search_department_and_status_filters(self):
        department = self.create_department()
        created = self.create_student(department)
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)

        response = self.client.get(
            reverse("student-list"),
            {
                "search": "Grace",
                "department": department.id,
                "status": "Active",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

        response = self.client.get(
            reverse("student-list"), {"status": "Graduated"}
        )
        self.assertEqual(response.data, [])

    def test_create_and_transfer_reject_inactive_departments(self):
        inactive = self.create_department(
            department_name="History",
            department_code="HIST",
            email="history@example.com",
            is_active=False,
        )

        response = self.create_student(inactive)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("department", response.data)

        target = self.create_department(
            department_name="Mathematics",
            department_code="MATH",
            email="math@example.com",
        )
        response = self.client.patch(
            reverse("student-detail", args=[student.data["id"]]),
            {"department": target.id},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["department"], target.id)

        active = self.create_department()
        student = self.create_student(active)
        self.assertEqual(student.status_code, status.HTTP_201_CREATED)

        response = self.client.patch(
            reverse("student-detail", args=[student.data["id"]]),
            {"department": inactive.id},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("department", response.data)

    def test_existing_student_can_be_updated_while_current_department_is_inactive(self):
        department = self.create_department()
        student = self.create_student(department)
        self.assertEqual(student.status_code, status.HTTP_201_CREATED)

        department.is_active = False
        department.save()

        response = self.client.patch(
            reverse("student-detail", args=[student.data["id"]]),
            {"student_status": "Inactive"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["student_status"], "Inactive")

    def test_invalid_student_fields_and_duplicate_values_are_rejected(self):
        department = self.create_department()
        self.create_student(department)

        duplicate = {
            "roll_number": "CS001",
            "first_name": "Grace",
            "last_name": "Hopper",
            "email": "grace@example.com",
            "phone_number": "9876543210",
            "date_of_birth": str(date.today() - timedelta(days=365 * 30)),
            "gender": "Female",
            "address": "123 Example Street",
            "admission_date": str(date.today()),
            "course_name": "Computer Science",
            "percentage": "90.00",
            "department": department.id,
        }
        response = self.client.post(
            reverse("student-list"), duplicate, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        invalid = {
            **duplicate,
            "roll_number": "CS002",
            "email": "not-an-email",
            "phone_number": "123",
            "date_of_birth": str(date.today() - timedelta(days=365 * 10)),
            "admission_date": str(date.today() + timedelta(days=1)),
            "percentage": "101",
        }
        response = self.client.post(
            reverse("student-list"), invalid, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        for field in (
            "email",
            "phone_number",
            "date_of_birth",
            "admission_date",
            "percentage",
        ):
            self.assertIn(field, response.data)

    def test_student_cannot_be_created_without_a_department(self):
        response = self.client.post(
            reverse("student-list"),
            {
                "roll_number": "CS001",
                "first_name": "Grace",
                "last_name": "Hopper",
                "email": "grace@example.com",
                "phone_number": "9876543210",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("department", response.data)

    def test_dashboard_counts_active_inactive_and_graduated_students(self):
        department = self.create_department()
        for index, student_status in enumerate(
            ("Active", "Inactive", "Graduated")
        ):
            response = self.create_student(
                department,
                roll_number=f"CS00{index}",
                email=f"student{index}@example.com",
                student_status=student_status,
            )
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        response = self.client.get(reverse("dashboard-summary"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["total_departments"], 1)
        self.assertEqual(response.data["total_students"], 3)
        self.assertEqual(response.data["active_students"], 1)
        self.assertEqual(response.data["inactive_students"], 1)
        self.assertEqual(
            response.data["department_counts"][0]["student_count"], 3
        )
