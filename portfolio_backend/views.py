from pathlib import Path

from django.conf import settings
from django.http import FileResponse, Http404, HttpResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


def frontend_app(request):
    index_path = settings.BASE_DIR / 'frontend' / 'dist' / 'index.html'
    if not index_path.exists():
        return HttpResponse(
            '<h1>Student Portfolio</h1>'
            '<p>The frontend has not been built yet. Run <code>cd frontend && npm run build</code>.</p>',
            status=503,
        )
    return FileResponse(index_path.open('rb'), content_type='text/html')


def frontend_asset(request, path):
    asset_path = (settings.BASE_DIR / 'frontend' / 'dist' / 'assets' / Path(path)).resolve()
    asset_root = (settings.BASE_DIR / 'frontend' / 'dist' / 'assets').resolve()
    if asset_root not in asset_path.parents or not asset_path.exists():
        raise Http404()
    return FileResponse(asset_path.open('rb'))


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
            'projects': request.build_absolute_uri('/api/projects/'),
        },
    })
