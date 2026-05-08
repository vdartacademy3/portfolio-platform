from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(required=False, allow_blank=True, write_only=True)
    display_name = serializers.CharField(source='full_name', read_only=True)
    profile_completion = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'first_name', 'last_name', 'full_name', 'display_name',
            'email', 'headline', 'bio', 'profile_picture', 'phone_number',
            'date_of_birth', 'gender', 'address', 'city', 'state', 'country',
            'linkedin_url', 'github_url', 'portfolio_url', 'resume', 'theme',
            'visitor_count', 'profile_completion',
        ]
        read_only_fields = ['id', 'username', 'visitor_count', 'profile_completion', 'display_name']

    def validate_email(self, value):
        email = value.lower().strip()
        queryset = User.objects.filter(email__iexact=email)
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)
        if queryset.exists():
            raise serializers.ValidationError('A user with this email already exists.')
        return email

    def validate_resume(self, value):
        if value and not value.name.lower().endswith('.pdf'):
            raise serializers.ValidationError('Resume must be a PDF file.')
        return value

    def update(self, instance, validated_data):
        full_name = validated_data.pop('full_name', '').strip()
        if full_name:
            first, *rest = full_name.split()
            instance.first_name = first
            instance.last_name = ' '.join(rest)
        return super().update(instance, validated_data)

    def get_profile_completion(self, obj):
        fields = [
            obj.first_name or obj.last_name,
            obj.email,
            obj.headline,
            obj.bio,
            obj.profile_picture,
            obj.phone_number,
            obj.city,
            obj.country,
            obj.linkedin_url or obj.github_url or obj.portfolio_url,
            obj.resume,
        ]
        completed = sum(1 for value in fields if value)
        return round((completed / len(fields)) * 100)

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password']
        extra_kwargs = {
            'email': {'required': True},
        }

    def validate_email(self, value):
        email = value.lower().strip()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError('A user with this email already exists.')
        return email
    
    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user
