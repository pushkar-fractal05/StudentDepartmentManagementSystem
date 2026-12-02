from django.test import SimpleTestCase, override_settings
from django.contrib.staticfiles import finders


@override_settings(
    ALLOWED_HOSTS=["testserver"],
    API_BASE_URL="https://api.example.test/api",
)
class PortalPageTests(SimpleTestCase):
    def test_departments_page_uses_existing_javascript_and_configured_api(self):
        response = self.client.get("/departments/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'content="https://api.example.test/api"')
        self.assertContains(response, "/static/js/department.js")
        self.assertNotContains(response, "/static/js/departments.js")
        self.assertIsNotNone(finders.find("js/department.js"))
        self.assertIsNone(finders.find("js/departments.js"))

    def test_student_form_and_dashboard_pages_render(self):
        for path, expected_script in (
            ("/", "/static/js/dashboard.js"),
            ("/departments/add/", "/static/js/department-form.js"),
            ("/departments/edit/1/", "/static/js/department-form.js"),
            ("/students/", "/static/js/students.js"),
            ("/students/add/", "/static/js/student-form.js"),
            ("/students/1/", "/static/js/student-profile.js"),
            ("/students/1/edit/", "/static/js/student-form.js"),
        ):
            with self.subTest(path=path):
                response = self.client.get(path)

                self.assertEqual(response.status_code, 200)
                self.assertContains(response, expected_script)

    def test_student_profile_has_details_and_separate_edit_link(self):
        response = self.client.get("/students/42/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Personal details")
        self.assertContains(response, "Study details")
        self.assertContains(response, "Edit student")
        self.assertContains(response, "student-profile.js")
        self.assertContains(response, "const STUDENT_ID = 42;")

    def test_student_edit_page_receives_student_id(self):
        response = self.client.get("/students/42/edit/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "student-form.js")
        self.assertContains(response, 'const STUDENT_ID = JSON.parse("42");')
