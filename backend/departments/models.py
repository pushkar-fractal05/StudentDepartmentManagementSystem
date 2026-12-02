from django.db import models
from django.core.validators import RegexValidator


class Department(models.Model):

    department_name = models.CharField(
        max_length=100,
        unique=True
    )

    department_code = models.CharField(
        max_length=10,
        unique=True
    )

    description = models.TextField(blank=True)

    hod_name = models.CharField(max_length=100)

    email = models.EmailField(unique=True)

    contact_number = models.CharField(
        max_length=10,
        validators=[
            RegexValidator(
                regex=r'^\d{10}$',
                message="Enter exactly 10 digits."
            )
        ]
    )

    established_date = models.DateField()

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.department_name