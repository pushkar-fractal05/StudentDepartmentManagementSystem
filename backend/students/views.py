from rest_framework import viewsets
from rest_framework.filters import SearchFilter
from django_filters.rest_framework import DjangoFilterBackend
from django_filters import rest_framework as filters

from .models import Student
from .serializers import StudentSerializer




class StudentFilter(filters.FilterSet):

    status = filters.CharFilter(
        field_name='student_status',
        lookup_expr='exact'
    )

    class Meta:
        model = Student
        fields = ['department', 'status']


class StudentViewSet(viewsets.ModelViewSet):

    queryset = Student.objects.select_related('department').all()

    serializer_class = StudentSerializer

    filter_backends = [
        SearchFilter,
        DjangoFilterBackend
    ]

    filterset_class = StudentFilter

    search_fields = [
        'first_name',
        'last_name',
        'roll_number'
    ]