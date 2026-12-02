"""URL configuration for backend API endpoints."""

from django.contrib import admin
from django.urls import path, include

from .dashboard import dashboard_summary

urlpatterns = [

    path('admin/', admin.site.urls),

    path('api/', include('departments.urls')),

    path('api/', include('students.urls')),

    path(
        'api/dashboard/summary/',
        dashboard_summary,
        name='dashboard-summary'
    ),

]