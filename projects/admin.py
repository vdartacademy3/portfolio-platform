from django.contrib import admin
from .models import Achievement, Activity, Certification, Education, Internship, Project, Skill

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['title', 'owner', 'created_at']
    search_fields = ['title', 'owner__username', 'tech_stack']


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'proficiency', 'percentage', 'owner']
    list_filter = ['category', 'proficiency']
    search_fields = ['name', 'owner__username']


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = ['institution_name', 'degree', 'start_year', 'end_year', 'owner']
    search_fields = ['institution_name', 'degree', 'owner__username']


@admin.register(Certification)
class CertificationAdmin(admin.ModelAdmin):
    list_display = ['name', 'issuing_organization', 'issue_date', 'owner']
    search_fields = ['name', 'issuing_organization', 'owner__username']


@admin.register(Internship)
class InternshipAdmin(admin.ModelAdmin):
    list_display = ['company_name', 'role', 'start_date', 'end_date', 'owner']
    search_fields = ['company_name', 'role', 'owner__username']


@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ['title', 'date', 'owner']
    search_fields = ['title', 'owner__username']


@admin.register(Activity)
class ActivityAdmin(admin.ModelAdmin):
    list_display = ['message', 'owner', 'created_at']
    search_fields = ['message', 'owner__username']
