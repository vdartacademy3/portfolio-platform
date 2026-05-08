from rest_framework import serializers
from .models import Achievement, Activity, Certification, Education, Internship, Project, Skill


class OwnerStampedSerializer(serializers.ModelSerializer):
    owner = serializers.ReadOnlyField(source='owner.username')

    class Meta:
        fields = ['id', 'owner', 'created_at', 'updated_at']
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']


class ProjectSerializer(OwnerStampedSerializer):
    technologies = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id', 'owner', 'title', 'description', 'tech_stack', 'technologies',
            'live_url', 'github_url', 'image', 'start_date', 'end_date',
            'project_type', 'role', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'owner', 'technologies', 'created_at', 'updated_at']

    def validate_title(self, value):
        title = value.strip()
        if not title:
            raise serializers.ValidationError('Title cannot be blank.')
        return title

    def validate_tech_stack(self, value):
        return value.strip()

    def validate(self, attrs):
        start = attrs.get('start_date', getattr(self.instance, 'start_date', None))
        end = attrs.get('end_date', getattr(self.instance, 'end_date', None))
        if start and end and end < start:
            raise serializers.ValidationError({'end_date': 'End date cannot be before start date.'})
        return attrs

    def get_technologies(self, obj):
        return [item.strip() for item in (obj.tech_stack or '').split(',') if item.strip()]


class SkillSerializer(OwnerStampedSerializer):
    class Meta:
        model = Skill
        fields = [
            'id', 'owner', 'name', 'category', 'proficiency', 'percentage',
            'icon', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

    def validate_percentage(self, value):
        if value > 100:
            raise serializers.ValidationError('Skill percentage must be between 0 and 100.')
        return value


class EducationSerializer(OwnerStampedSerializer):
    class Meta:
        model = Education
        fields = [
            'id', 'owner', 'institution_name', 'degree', 'department', 'start_year',
            'end_year', 'score', 'description', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

    def validate(self, attrs):
        start = attrs.get('start_year', getattr(self.instance, 'start_year', None))
        end = attrs.get('end_year', getattr(self.instance, 'end_year', None))
        if start and end and end < start:
            raise serializers.ValidationError({'end_year': 'End year cannot be before start year.'})
        return attrs


class CertificationSerializer(OwnerStampedSerializer):
    class Meta:
        model = Certification
        fields = [
            'id', 'owner', 'name', 'issuing_organization', 'issue_date',
            'expiry_date', 'credential_id', 'credential_url', 'certificate_file',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

    def validate(self, attrs):
        issue = attrs.get('issue_date', getattr(self.instance, 'issue_date', None))
        expiry = attrs.get('expiry_date', getattr(self.instance, 'expiry_date', None))
        if issue and expiry and expiry < issue:
            raise serializers.ValidationError({'expiry_date': 'Expiry date cannot be before issue date.'})
        return attrs


class InternshipSerializer(OwnerStampedSerializer):
    class Meta:
        model = Internship
        fields = [
            'id', 'owner', 'company_name', 'role', 'start_date', 'end_date',
            'location', 'description', 'skills_used', 'offer_letter',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

    def validate(self, attrs):
        start = attrs.get('start_date', getattr(self.instance, 'start_date', None))
        end = attrs.get('end_date', getattr(self.instance, 'end_date', None))
        if start and end and end < start:
            raise serializers.ValidationError({'end_date': 'End date cannot be before start date.'})
        return attrs


class AchievementSerializer(OwnerStampedSerializer):
    class Meta:
        model = Achievement
        fields = [
            'id', 'owner', 'title', 'description', 'date', 'image',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']


class ActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Activity
        fields = ['id', 'message', 'created_at']
