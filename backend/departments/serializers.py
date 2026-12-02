from rest_framework import serializers
from django.utils import timezone
from .models import Department


class DepartmentSerializer(serializers.ModelSerializer):

    student_count = serializers.IntegerField(
        read_only=True
    )

    class Meta:
        model = Department
        fields = '__all__'

    def validate_department_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Department name cannot be empty."
            )

        return value

    def validate_department_code(self, value):
        value = value.strip().upper()

        if not value:
            raise serializers.ValidationError(
                "Department code is required."
            )

        return value

    def validate_established_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError(
                "Established date cannot be in the future."
            )

        return value

    def validate(self, data):
        for field in ['hod_name', 'description']:
            if field in data and field == 'hod_name':
                data[field] = data[field].strip()

        return data