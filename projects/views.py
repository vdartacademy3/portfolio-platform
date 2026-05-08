from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.db.models import Count, Q
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Achievement, Activity, Certification, Education, Internship, Project, Skill
from .serializers import (
    AchievementSerializer,
    ActivitySerializer,
    CertificationSerializer,
    EducationSerializer,
    InternshipSerializer,
    ProjectSerializer,
    SkillSerializer,
)
from users.serializers import UserSerializer

User = get_user_model()


class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.owner == request.user


def record_activity(user, message):
    Activity.objects.create(owner=user, message=message)


class OwnerScopedListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.model.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        instance = serializer.save(owner=self.request.user)
        record_activity(self.request.user, f'Added {self.activity_name}: {instance}')


class OwnerScopedDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrReadOnly]

    def get_queryset(self):
        return self.model.objects.filter(owner=self.request.user)

    def perform_update(self, serializer):
        instance = serializer.save()
        record_activity(self.request.user, f'Updated {self.activity_name}: {instance}')

    def perform_destroy(self, instance):
        record_activity(self.request.user, f'Deleted {self.activity_name}: {instance}')
        instance.delete()


class ProjectListCreateView(OwnerScopedListCreateView):
    serializer_class = ProjectSerializer
    model = Project
    activity_name = 'project'

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = Project.objects.select_related('owner')
        if self.request.user.is_authenticated and self.request.query_params.get('mine') == 'true':
            queryset = queryset.filter(owner=self.request.user)
        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(Q(title__icontains=search) | Q(tech_stack__icontains=search))
        return queryset


class ProjectDetailView(OwnerScopedDetailView):
    queryset = Project.objects.select_related('owner')
    serializer_class = ProjectSerializer
    model = Project
    activity_name = 'project'


class SkillListCreateView(OwnerScopedListCreateView):
    serializer_class = SkillSerializer
    model = Skill
    activity_name = 'skill'

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get('category', '').strip()
        if category:
            queryset = queryset.filter(category=category)
        return queryset


class SkillDetailView(OwnerScopedDetailView):
    serializer_class = SkillSerializer
    model = Skill
    activity_name = 'skill'


class EducationListCreateView(OwnerScopedListCreateView):
    serializer_class = EducationSerializer
    model = Education
    activity_name = 'education'


class EducationDetailView(OwnerScopedDetailView):
    serializer_class = EducationSerializer
    model = Education
    activity_name = 'education'


class CertificationListCreateView(OwnerScopedListCreateView):
    serializer_class = CertificationSerializer
    model = Certification
    activity_name = 'certification'


class CertificationDetailView(OwnerScopedDetailView):
    serializer_class = CertificationSerializer
    model = Certification
    activity_name = 'certification'


class InternshipListCreateView(OwnerScopedListCreateView):
    serializer_class = InternshipSerializer
    model = Internship
    activity_name = 'experience'


class InternshipDetailView(OwnerScopedDetailView):
    serializer_class = InternshipSerializer
    model = Internship
    activity_name = 'experience'


class AchievementListCreateView(OwnerScopedListCreateView):
    serializer_class = AchievementSerializer
    model = Achievement
    activity_name = 'achievement'


class AchievementDetailView(OwnerScopedDetailView):
    serializer_class = AchievementSerializer
    model = Achievement
    activity_name = 'achievement'


class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        profile_data = UserSerializer(user, context={'request': request}).data
        counts = {
            'projects': Project.objects.filter(owner=user).count(),
            'skills': Skill.objects.filter(owner=user).count(),
            'certifications': Certification.objects.filter(owner=user).count(),
            'education': Education.objects.filter(owner=user).count(),
            'internships': Internship.objects.filter(owner=user).count(),
            'achievements': Achievement.objects.filter(owner=user).count(),
            'visitors': user.visitor_count,
        }
        activities = Activity.objects.filter(owner=user)[:8]
        return Response({
            'profile_completion': profile_data['profile_completion'],
            'counts': counts,
            'recent_activities': ActivitySerializer(activities, many=True).data,
        })


class PublicPortfolioView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, username=None):
        if username:
            user = User.objects.filter(username=username).first()
        elif request.user.is_authenticated:
            user = request.user
        else:
            return Response({
                'profile': {},
                'projects': [],
                'skills': [],
                'education': [],
                'certifications': [],
                'internships': [],
                'achievements': [],
            })
        if not user:
            return Response({'detail': 'No portfolio is available yet.'}, status=status.HTTP_404_NOT_FOUND)

        if not request.user.is_authenticated or request.user.pk != user.pk:
            User.objects.filter(pk=user.pk).update(visitor_count=user.visitor_count + 1)
            user.refresh_from_db()

        return Response({
            'profile': UserSerializer(user, context={'request': request}).data,
            'projects': ProjectSerializer(Project.objects.filter(owner=user), many=True, context={'request': request}).data,
            'skills': SkillSerializer(Skill.objects.filter(owner=user), many=True).data,
            'education': EducationSerializer(Education.objects.filter(owner=user), many=True).data,
            'certifications': CertificationSerializer(Certification.objects.filter(owner=user), many=True, context={'request': request}).data,
            'internships': InternshipSerializer(Internship.objects.filter(owner=user), many=True, context={'request': request}).data,
            'achievements': AchievementSerializer(Achievement.objects.filter(owner=user), many=True, context={'request': request}).data,
        })


class PublicPortfolioListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        users = (
            User.objects.annotate(
                project_count=Count('projects', distinct=True),
                skill_count=Count('skill', distinct=True),
                certification_count=Count('certification', distinct=True),
            )
            .filter(project_count__gt=0)
            .order_by('-project_count', '-visitor_count', '-date_joined')[:12]
        )
        portfolios = []
        for user in users:
            portfolios.append({
                'username': user.username,
                'display_name': user.full_name,
                'headline': user.headline,
                'bio': user.bio,
                'city': user.city,
                'state': user.state,
                'country': user.country,
                'profile_picture': request.build_absolute_uri(user.profile_picture.url) if user.profile_picture else '',
                'project_count': user.project_count,
                'skill_count': user.skill_count,
                'certification_count': user.certification_count,
                'visitor_count': user.visitor_count,
            })
        return Response(portfolios)


class ContactPortfolioOwnerView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, username):
        user = generics.get_object_or_404(User, username=username)
        name = str(request.data.get('name', '')).strip()
        email = str(request.data.get('email', '')).strip()
        message = str(request.data.get('message', '')).strip()
        if not name or not email or not message:
            return Response({'detail': 'Name, email, and message are required.'}, status=status.HTTP_400_BAD_REQUEST)
        send_mail(
            subject=f'Portfolio contact from {name}',
            message=f'From: {name} <{email}>\n\n{message}',
            from_email=None,
            recipient_list=[user.email],
            fail_silently=True,
        )
        return Response({'detail': 'Message sent successfully.'})
