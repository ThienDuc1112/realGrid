# Kho hàng

GET /api/inventory nhận page, size, keyword, warehouseId và sort. GET /api/inventory/{id} đọc một bản ghi. POST /api/inventory tạo, PUT /api/inventory/{id} sửa và DELETE /api/inventory/{id} xoá.

POST /api/inventory/batch nhận tối đa 200 thay đổi và 200 ID xoá trong một giao dịch. Dòng thiếu inventoryId là dòng mới. Ví dụ thay đổi dòng 1 trong dữ liệu mẫu.

```json
{"changes":[{"inventoryId":1,"warehouseId":1,"productId":1,"quantity":10,"reservedQuantity":1,"reorderLevel":3,"location":"A-1"}],"deleted":[]}
```

Server gán lastUpdated, tính availableQuantity, trả danh sách dòng đã lưu kèm ID. GET sản phẩm tính tổng quantity từ các kho. 400 cho số lượng không hợp lệ hoặc một ID xuất hiện hai lần. 404 cho ID không tồn tại. 409 khi trùng cặp kho và sản phẩm. Một lỗi làm toàn bộ giao dịch bị hoàn tác.
