from django.urls import path
from . import views


urlpatterns = [

    path('', views.dashboard, name='dashboard'),

    path(
        'departments/',
        views.departments,
        name='departments'
    ),

    path(
        'departments/add/',
        views.department_form,
        name='add_department'
    ),

    path(
        'departments/edit/<int:department_id>/',
        views.department_form,
        name='edit_department'
    ),

    path(
        'students/',
        views.students,
        name='students'
    ),

    path(
        'students/add/',
        views.student_form,
        name='add_student'
    ),

    path(
        'students/<int:student_id>/',
        views.student_profile,
        name='student_profile'
    ),

    path(
        'students/<int:student_id>/edit/',
        views.student_form,
        name='edit_student'
    ),

]