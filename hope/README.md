Hướng dẫn nhanh: Django project mẫu để nhập dữ liệu từ CSV, lưu vào SQLite, render JSON vào template và trực quan hóa bằng D3.js.

Các bước cơ bản:
1. Giả sử bạn đã cài Python và pip.
2. (Tùy chọn) Tạo virtualenv và activate.
3. Cài dependencies: pip install -r requirements.txt
4. Di chuyển file data.csv thật của bạn vào dự án (ví dụ đặt ở D:\Năm 3\Trực quan hóa dữ liệu\Tuần 7\data.csv hoặc copy vào dashboard/data.csv)
5. Chạy migrations (nếu muốn tạo DB bằng Django) hoặc dùng lệnh importcsv để nạp dữ liệu:
   python manage.py importcsv "D:\Năm 3\Trực quan hóa dữ liệu\Tuần 7\data.csv"
6. Chạy server: python manage.py runserver
7. Mở http://127.0.0.1:8000/ để xem trực quan hóa.

Ghi chú: File mẫu gồm:
- manage.py
- vizproj/ (settings, urls, wsgi)
- dashboard/ (models, views, templates, static, management command importcsv)
- sample_data.csv (một vài dòng ví dụ)
- requirements.txt
