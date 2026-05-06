from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from .views import api_root, frontend_app, frontend_asset

urlpatterns = [
    path('', frontend_app, name='frontend-app'),
    path('assets/<path:path>', frontend_asset, name='frontend-asset'),
    path('api/', api_root, name='api-root'),
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/', include('projects.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
