from django.db import models

class DonHang(models.Model):
    thoi_gian_tao_don = models.DateTimeField()
    ma_don_hang = models.CharField(max_length=50)
    ma_khach_hang = models.CharField(max_length=50)
    ten_khach_hang = models.CharField(max_length=100)
    ma_pkkh = models.CharField(max_length=50, blank=True, null=True)
    mo_ta_phan_khuc = models.CharField(max_length=100, blank=True, null=True)
    ma_nhom_hang = models.CharField(max_length=50, blank=True, null=True)
    ten_nhom_hang = models.CharField(max_length=100, blank=True, null=True)
    ma_mat_hang = models.CharField(max_length=50)
    ten_mat_hang = models.CharField(max_length=200)
    gia_nhap = models.FloatField()
    so_luong = models.IntegerField()
    don_gia = models.FloatField()
    thanh_tien = models.FloatField()

    def __str__(self):
        return f"{self.ma_don_hang} - {self.ten_mat_hang}"
