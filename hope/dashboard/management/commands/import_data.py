from django.core.management.base import BaseCommand
import csv
from dashboard.models import DonHang

class Command(BaseCommand):
    help = "Import data from data.csv into the database"

    def handle(self, *args, **kwargs):
        with open("data.csv", newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                DonHang.objects.create(
                    thoi_gian_tao_don=row["Thời gian tạo đơn"],
                    ma_don_hang=row["Mã đơn hàng"],
                    ma_khach_hang=row["Mã khách hàng"],
                    ten_khach_hang=row["Tên khách hàng"],
                    ma_pkkh=row["Mã PKKH"],
                    mo_ta_phan_khuc=row["Mô tả Phân Khúc Khách hàng"],
                    ma_nhom_hang=row["Mã nhóm hàng"],
                    ten_nhom_hang=row["Tên nhóm hàng"],
                    ma_mat_hang=row["Mã mặt hàng"],
                    ten_mat_hang=row["Tên mặt hàng"],
                    gia_nhap=row["Giá Nhập"],
                    so_luong=row["SL"],
                    don_gia=row["Đơn giá"],
                    thanh_tien=row["Thành tiền"],
                )
        self.stdout.write(self.style.SUCCESS("Data imported successfully!"))
