from django.db import models
from django.conf import settings

class Project(models.Model):
    PROJECT_TYPE_CHOICES = [
        ('individual', 'Individual'),
        ('team', 'Team'),
    ]

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='projects')
    title = models.CharField(max_length=255)
    description = models.TextField()
    tech_stack = models.CharField(max_length=255, blank=True)
    live_url = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    image = models.ImageField(upload_to='projects/', blank=True, null=True)
    start_date = models.DateField(blank=True, null=True)
    end_date = models.DateField(blank=True, null=True)
    project_type = models.CharField(max_length=20, choices=PROJECT_TYPE_CHOICES, default='individual')
    role = models.CharField(max_length=120, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['owner', '-created_at']),
        ]

    def __str__(self):
        return self.title


class TimestampedOwnerModel(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Skill(TimestampedOwnerModel):
    CATEGORY_CHOICES = [
        ('frontend', 'Frontend'),
        ('backend', 'Backend'),
        ('database', 'Database'),
        ('programming', 'Programming Languages'),
        ('tools', 'Tools'),
        ('cloud', 'Cloud'),
        ('soft_skills', 'Soft Skills'),
    ]
    PROFICIENCY_CHOICES = [
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('advanced', 'Advanced'),
        ('expert', 'Expert'),
    ]

    name = models.CharField(max_length=120)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    proficiency = models.CharField(max_length=20, choices=PROFICIENCY_CHOICES, default='intermediate')
    percentage = models.PositiveSmallIntegerField(default=50)
    icon = models.CharField(max_length=80, blank=True)

    class Meta:
        ordering = ['category', 'name']
        unique_together = [('owner', 'name', 'category')]

    def __str__(self):
        return self.name


class Education(TimestampedOwnerModel):
    institution_name = models.CharField(max_length=180)
    degree = models.CharField(max_length=160)
    department = models.CharField(max_length=160, blank=True)
    start_year = models.PositiveSmallIntegerField()
    end_year = models.PositiveSmallIntegerField(blank=True, null=True)
    score = models.CharField(max_length=60, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ['-start_year', '-end_year']

    def __str__(self):
        return f'{self.degree} - {self.institution_name}'


class Certification(TimestampedOwnerModel):
    name = models.CharField(max_length=180)
    issuing_organization = models.CharField(max_length=180)
    issue_date = models.DateField()
    expiry_date = models.DateField(blank=True, null=True)
    credential_id = models.CharField(max_length=120, blank=True)
    credential_url = models.URLField(blank=True)
    certificate_file = models.FileField(upload_to='certificates/', blank=True, null=True)

    class Meta:
        ordering = ['-issue_date']

    def __str__(self):
        return self.name


class Internship(TimestampedOwnerModel):
    company_name = models.CharField(max_length=180)
    role = models.CharField(max_length=160)
    start_date = models.DateField()
    end_date = models.DateField(blank=True, null=True)
    location = models.CharField(max_length=160, blank=True)
    description = models.TextField(blank=True)
    skills_used = models.CharField(max_length=255, blank=True)
    offer_letter = models.FileField(upload_to='offer_letters/', blank=True, null=True)

    class Meta:
        ordering = ['-start_date']

    def __str__(self):
        return f'{self.role} at {self.company_name}'


class Achievement(TimestampedOwnerModel):
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    date = models.DateField()
    image = models.ImageField(upload_to='achievements/', blank=True, null=True)

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return self.title


class Activity(TimestampedOwnerModel):
    message = models.CharField(max_length=255)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'activities'

    def __str__(self):
        return self.message
