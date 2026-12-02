from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.filters import SearchFilter
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Count
from .models import Department
from .serializers import DepartmentSerializer

from django.db.models import ProtectedError
from rest_framework.exceptions import ValidationError


class DepartmentViewSet(viewsets.ModelViewSet):

    serializer_class = DepartmentSerializer

    filter_backends = [
        SearchFilter,
        DjangoFilterBackend
    ]

    search_fields = [
        'department_name',
        'department_code'
    ]

    filterset_fields = ['is_active']

    def get_queryset(self):
        return Department.objects.annotate(
            student_count=Count('students')
        )

    @action(
        detail=True,
        methods=['get'],
        url_path='students'
    )
    def students(self, request, pk=None):

        department = self.get_object()

        students = department.students.all()

        from students.serializers import StudentSerializer

        serializer = StudentSerializer(
            students,
            many=True
        )

        return Response(serializer.data)
    
    def perform_destroy(self, instance):

        try:
            instance.delete()

        except ProtectedError:
            raise ValidationError({
                "error": "This department cannot be deleted because students are assigned to it."
            })