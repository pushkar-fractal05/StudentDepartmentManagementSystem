from datetime import date, timedelta

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from students.models import Student
from .models import Department


class DepartmentApiTests(APITestCase):
    def create_department(self, **overrides):
        data = {
            "department_name": "Computer Science",
            "department_code": "CS",
            "description": "Computing department",
            "hod_name": "Ada Lovelace",
            "email": "cs@example.com",
            "contact_number": "0123456789",
            "established_date": date.today() - timedelta(days=365),
            "is_active": True,
        }
        data.update(overrides)
        return Department.objects.create(**data)

    def create_student(self, department):
        return Student.objects.create(
            roll_number="CS001",
            first_name="Grace",
            last_name="Hopper",
            email="grace@example.com",
            phone_number="9876543210",
            date_of_birth=date.today() - timedelta(days=365 * 30),
            gender="Female",
            address="123 Example Street",
            admission_date=date.today(),
            course_name="Computer Science",
            percentage="90.00",
            department=department,
        )

    def test_create_retrieve_update_and_delete_department(self):
        data = {
            "department_name": "Mathematics",
            "department_code": "math",
            "description": "",
            "hod_name": "Katherine Johnson",
            "email": "math@example.com",
            "contact_number": "0012345678",
            "established_date": str(date.today() - timedelta(days=365)),
            "is_active": True,
        }

        response = self.client.post(
            reverse("department-list"), data, format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        department_id = response.data["id"]
        self.assertEqual(response.data["department_code"], "MATH")

        response = self.client.get(
            reverse("department-detail", args=[department_id])
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        response = self.client.patch(
            reverse("department-detail", args=[department_id]),
            {"department_name": "Applied Mathematics"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["department_name"], "Applied Mathematics")

        response = self.client.delete(
            reverse("department-detail", args=[department_id])
        )
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_search_active_filter_and_student_count(self):
        active = self.create_department()
        inactive = self.create_department(
            department_name="History",
            department_code="HIST",
            email="history@example.com",
            is_active=False,
        )
        self.create_student(active)

        response = self.client.get(
            reverse("department-list"),
            {"search": "Computer", "is_active": "true"},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["id"], active.id)
        self.assertEqual(response.data[0]["student_count"], 1)

        response = self.client.get(
            reverse("department-list"), {"is_active": "false"}
        )
        self.assertEqual([item["id"] for item in response.data], [inactive.id])

    def test_department_students_endpoint_lists_associated_students(self):
        department = self.create_department()
        student = self.create_student(department)

        response = self.client.get(
            reverse("department-students", args=[department.id])
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["id"] for item in response.data], [student.id])

    def test_department_with_students_cannot_be_deleted(self):
        department = self.create_department()
        self.create_student(department)

        response = self.client.delete(
            reverse("department-detail", args=[department.id])
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("cannot be deleted", str(response.data).lower())
        self.assertTrue(Department.objects.filter(pk=department.id).exists())

    def test_duplicate_and_invalid_department_values_are_rejected(self):
        self.create_department()
        duplicate = {
            "department_name": "Computer Science",
            "department_code": "CS",
            "hod_name": "Ada Lovelace",
            "email": "cs@example.com",
            "contact_number": "0123456789",
            "established_date": str(date.today() - timedelta(days=365)),
        }

        response = self.client.post(
            reverse("department-list"), duplicate, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        invalid = {
            **duplicate,
            "department_name": "New Department",
            "department_code": "NEW",
            "email": "new@example.com",
            "contact_number": "123",
            "established_date": str(date.today() + timedelta(days=1)),
        }
        response = self.client.post(
            reverse("department-list"), invalid, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("contact_number", response.data)
        self.assertIn("established_date", response.data)
