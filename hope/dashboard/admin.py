from django.contrib import admin
from .models import DonHang

@admin.register(DonHang)
class DonHangAdmin(admin.ModelAdmin):
    list_display = ("ma_don_hang", "ten_mat_hang", "so_luong", "thanh_tien", "thoi_gian_tao_don")
