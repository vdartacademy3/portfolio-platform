from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from .views import api_root, frontend_app, frontend_asset, frontend_static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', api_root, name='api-root'),
    path('api/auth/', include('users.urls')),
    path('api/', include('projects.urls')),

    # Vite built assets  /assets/index-abc123.js
    path('assets/<path:path>', frontend_asset, name='frontend-asset'),

    # Dist-root static files  /robots.txt  /favicon.svg
    re_path(r'^(?P<path>robots\.txt|favicon\..+|manifest\.json)$', frontend_static, name='frontend-static'),

    # SPA catch-all — every other non-API path serves index.html
    # This makes /u/username, /dashboard, /auth work on hard refresh
    re_path(r'^(?!api/|admin/|media/).*$', frontend_app, name='frontend-app'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
