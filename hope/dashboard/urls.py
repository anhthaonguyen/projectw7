from django.urls import path
from . import views

urlpatterns = [
    path("", views.index, name="index"),        # Trang chính → index.html
    path("api/data/", views.get_data, name="get_data"),  # API trả JSON từ CSV
]

