from django.shortcuts import render


def dashboard(request):
    return render(request, 'dashboard.html')


def departments(request):
    return render(request, 'departments.html')


def department_form(request, department_id=None):
    return render(
        request,
        'department_form.html',
        {'department_id': department_id}
    )


def students(request):
    return render(request, 'students.html')


def student_form(request, student_id=None):
    return render(
        request,
        'student_form.html',
        {'student_id': student_id}
    )


def student_profile(request, student_id):
    return render(
        request,
        'student_profile.html',
        {'student_id': student_id}
    )