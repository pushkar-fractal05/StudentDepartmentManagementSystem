"""Dashboard summary API endpoint."""

from rest_framework.decorators import api_view
from rest_framework.response import Response
from departments.models import Department
from students.models import Student
from django.db.models import Count


@api_view(['GET'])
def dashboard_summary(request):

    total_departments = Department.objects.count()

    total_students = Student.objects.count()

    active_students = Student.objects.filter(
        student_status='Active'
    ).count()

    inactive_students = Student.objects.filter(
        student_status='Inactive'
    ).count()

    department_counts = Department.objects.annotate(
        student_count=Count('students')
    ).values(
        'id',
        'department_name',
        'department_code',
        'student_count'
    )

    data = {
        'total_departments': total_departments,
        'total_students': total_students,
        'active_students': active_students,
        'inactive_students': inactive_students,
        'department_counts': list(department_counts)
    }

    return Response(data)