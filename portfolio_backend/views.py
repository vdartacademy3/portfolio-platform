from pathlib import Path
import mimetypes

from django.conf import settings
from django.http import FileResponse, Http404, HttpResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

DIST_DIR = settings.BASE_DIR / 'frontend' / 'dist'


def frontend_app(request):
    """Serve index.html for all SPA routes."""
    index_path = DIST_DIR / 'index.html'
    if not index_path.exists():
        return HttpResponse(
            '<h1>Student Portfolio</h1>'
            '<p>Frontend not built yet. Run <code>cd frontend && npm run build</code>.</p>',
            status=503,
        )
    return FileResponse(index_path.open('rb'), content_type='text/html')


def frontend_asset(request, path):
    """Serve built Vite assets from /assets/."""
    asset_path = (DIST_DIR / 'assets' / Path(path)).resolve()
    asset_root = (DIST_DIR / 'assets').resolve()
    if asset_root not in asset_path.parents or not asset_path.exists():
        raise Http404()
    mime, _ = mimetypes.guess_type(str(asset_path))
    return FileResponse(asset_path.open('rb'), content_type=mime or 'application/octet-stream')


def frontend_static(request, path):
    """Serve other static files from dist root (robots.txt, favicon, etc.)."""
    file_path = (DIST_DIR / Path(path)).resolve()
    if DIST_DIR.resolve() not in file_path.parents or not file_path.exists():
        raise Http404()
    mime, _ = mimetypes.guess_type(str(file_path))
    return FileResponse(file_path.open('rb'), content_type=mime or 'application/octet-stream')


@api_view(['GET'])
@permission_classes([AllowAny])
def api_root(request):
    return Response({
        'message': 'Student Portfolio API',
        'endpoints': {
            'register': request.build_absolute_uri('/api/auth/register/'),
            'login': request.build_absolute_uri('/api/auth/login/'),
            'refresh_token': request.build_absolute_uri('/api/auth/token/refresh/'),
            'profile': request.build_absolute_uri('/api/auth/profile/'),
            'change_password': request.build_absolute_uri('/api/auth/change-password/'),
            'dashboard': request.build_absolute_uri('/api/dashboard/'),
            'portfolio_gallery': request.build_absolute_uri('/api/portfolios/'),
            'public_portfolio': request.build_absolute_uri('/api/portfolio/<username>/'),
            'projects': request.build_absolute_uri('/api/projects/'),
            'skills': request.build_absolute_uri('/api/skills/'),
            'education': request.build_absolute_uri('/api/education/'),
            'certifications': request.build_absolute_uri('/api/certifications/'),
            'internships': request.build_absolute_uri('/api/internships/'),
            'achievements': request.build_absolute_uri('/api/achievements/'),
        },
    })
