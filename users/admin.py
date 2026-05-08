from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth import get_user_model

User = get_user_model()

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('Portfolio Profile', {
            'fields': (
                'headline', 'bio', 'profile_picture', 'phone_number', 'date_of_birth',
                'gender', 'address', 'city', 'state', 'country', 'linkedin_url',
                'github_url', 'portfolio_url', 'resume', 'theme', 'visitor_count',
            )
        }),
    )
    list_display = ['username', 'email', 'headline', 'is_staff', 'visitor_count']
