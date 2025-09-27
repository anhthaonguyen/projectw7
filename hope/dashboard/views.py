import csv
from pathlib import Path
import pandas as pd
from django.http import JsonResponse
from django.shortcuts import render

# Trang chính hiển thị biểu đồ
def index(request):
    csv_file = Path("data.csv")  # file CSV để cùng cấp với manage.py
    df = pd.read_csv(csv_file)
    data = df.to_dict(orient="records")
    return render(request, "dashboard/index.html", {"data": data})

# API trả dữ liệu JSON từ CSV
def get_data(request):
    csv_file = Path("data.csv")
    data = []
    with open(csv_file, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            data.append(row)
    return JsonResponse(data, safe=False)

from django.http import JsonResponse
import csv, os
from django.conf import settings

def api_data(request):
    csv_path = os.path.join(settings.BASE_DIR, "data.csv")
    rows = []
    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            rows.append(r)
    return JsonResponse(rows, safe=False)
