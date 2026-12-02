from rest_framework import serializers
from django.utils import timezone
from .models import Student
from departments.models import Department


class StudentSerializer(serializers.ModelSerializer):

    department_name = serializers.CharField(
        source='department.department_name',
        read_only=True
    )

    class Meta:
        model = Student
        fields = '__all__'

    def validate_date_of_birth(self, value):

        today = timezone.localdate()

        if value > today:
            raise serializers.ValidationError(
                "Date of birth cannot be in the future."
            )

        age = today.year - value.year

        if (today.month, today.day) < (value.month, value.day):
            age -= 1

        if age < 16:
            raise serializers.ValidationError(
                "Student must be at least 16 years old."
            )

        return value

    def validate_admission_date(self, value):

        if value > timezone.localdate():
            raise serializers.ValidationError(
                "Admission date cannot be in the future."
            )

        return value

    def validate_percentage(self, value):

        if value < 0 or value > 100:
            raise serializers.ValidationError(
                "Percentage must be between 0 and 100."
            )

        return value

    def validate_department(self, value):

        if not value.is_active:

            if self.instance and self.instance.department_id == value.id:
                return value

            raise serializers.ValidationError(
                "Students can only be assigned or transferred to active departments."
            )

        return value

    def validate(self, data):

        if 'first_name' in data:
            data['first_name'] = data['first_name'].strip()

        if 'last_name' in data:
            data['last_name'] = data['last_name'].strip()

        if 'roll_number' in data:
            data['roll_number'] = data['roll_number'].strip().upper()

        return data