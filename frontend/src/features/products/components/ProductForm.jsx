import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
} from "antd";
import { productInput } from "../schemas/product";
import { writeProduct, loadOptions } from "../services/productApi";

export default function ProductForm({ item, onCancel, onSaved }) {
  const cache = useQueryClient();
  const lookups = useQuery({
    queryKey: ["productOptions"],
    queryFn: ({ signal }) =>
      Promise.all(
        ["categories", "brands"].map((key) => loadOptions(key, signal)),
      ),
  });
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: item.id
      ? item
      : { sku: "", productName: "", active: true, price: 0, cost: 0 },
  });
  const save = useMutation({
    mutationFn: writeProduct,
    onSuccess: async (result) => {
      await cache.invalidateQueries({ queryKey: ["products"] });
      onSaved(result);
    },
    onError: (error) => {
      const fields = error.response?.data?.fields || {};
      for (const [key, message] of Object.entries(fields))
        setError(key, { message });
    },
  });
  const submit = handleSubmit((values) => {
    const parsed = productInput.safeParse(values);
    if (parsed.success) save.mutate({ id: item.id, data: parsed.data });
    else
      for (const issue of parsed.error.issues)
        setError(issue.path[0], { message: "Kiểm tra lại giá trị này" });
  });
  const fields = [
    ["sku", "SKU", Input, { maxLength: 64 }],
    ["productName", "Tên sản phẩm", Input, { maxLength: 255 }],
    ["categoryId", "Danh mục", Select, { options: lookups.data?.[0] }],
    ["brandId", "Thương hiệu", Select, { options: lookups.data?.[1] }],
    ["price", "Giá bán", InputNumber, { min: 0, precision: 2 }],
    ["cost", "Giá vốn", InputNumber, { min: 0, precision: 2 }],
    ["active", "Đang bán", Switch, {}],
  ];
  return (
    <Modal
      open
      title={item.id ? "Sửa sản phẩm" : "Thêm sản phẩm"}
      footer={null}
      onCancel={onCancel}
      closable={!save.isPending}
      maskClosable={false}
      keyboard={!save.isPending}
    >
      <Form layout="vertical" onFinish={submit} disabled={save.isPending}>
        {lookups.isError && (
          <Alert
            type="error"
            message="Không tải được danh mục hoặc thương hiệu"
            action={<Button onClick={() => lookups.refetch()}>Thử lại</Button>}
          />
        )}
        {fields.map(([name, label, Component, props]) => (
          <Form.Item
            key={name}
            label={label}
            htmlFor={name}
            validateStatus={errors[name] && "error"}
            help={errors[name]?.message}
          >
            <Controller
              name={name}
              control={control}
              render={({ field }) => (
                <Component
                  id={name}
                  {...field}
                  {...props}
                  style={name === "active" ? {} : { width: "100%" }}
                />
              )}
            />
          </Form.Item>
        ))}
        {save.error && (
          <Alert
            type="error"
            message={
              save.error.response?.data?.message ||
              "Không xác nhận được kết quả. Hãy tải lại dữ liệu."
            }
          />
        )}
        <Space wrap>
          <Button
            type="primary"
            htmlType="submit"
            disabled={!lookups.data}
            loading={save.isPending}
          >
            Lưu
          </Button>
          <Button onClick={onCancel}>Huỷ</Button>
          {item.id && (
            <Popconfirm
              title={"Xoá " + item.sku + "?"}
              okText="Xác nhận xoá"
              cancelText="Huỷ"
              onConfirm={() => save.mutate({ id: item.id, remove: true })}
            >
              <Button danger>Xoá</Button>
            </Popconfirm>
          )}
        </Space>
      </Form>
    </Modal>
  );
}
