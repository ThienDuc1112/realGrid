import { lazy, Suspense, useState, useCallback, useMemo } from "react";
import {
  Alert,
  Button,
  Empty,
  Skeleton,
  Space,
  message,
} from "antd";
import ProductForm from "../components/ProductForm";
import ImportProducts from "../components/ImportProducts";
import { Boxes, CircleCheck, KeyRound, Package, RefreshCw } from "lucide-react";
import { useProducts } from "../hooks/useProducts";
import { fields } from "../grid/productFields";
import { columns } from "../grid/productColumns";
import { configureProducts } from "../grid/productEvents";
import ProductToolbar from "../components/ProductToolbar";
import ProductFilter from "../components/ProductFilter";
import ProductStatus from "../components/ProductStatus";
import { license } from "../../../realgrid/license";
import s from "./Products.module.css";

const BaseRealGrid = lazy(
  () => import("../../../realgrid/components/BaseRealGrid"),
);
const format = (n) => (n == null ? "—" : n.toLocaleString("vi-VN"));

function LicenseInfo({ product }) {
  return (
    <div className={s.license}>
      <article className={s.preview}>
        <small>Sản phẩm đầu trang · {product.sku}</small>
        <h2>{product.productName}</h2>
        <p>
          {product.category} · {product.brand}
        </p>
        <strong>{format(product.price)} ₫</strong> · Tồn kho{" "}
        {format(product.stockQuantity)}
      </article>
      <div>
        <KeyRound size={26} />
        <h2>Cần license để hiển thị RealGrid2</h2>
        <p>
          Đặt <code>VITE_REALGRID_LICENSE</code> trong{" "}
          <code>frontend/.env.local</code> rồi khởi động lại Vite.
        </p>
        <Button
          href="https://support.realgrid.com/download"
          target="_blank"
          rel="noreferrer"
        >
          Trang cấp license
        </Button>
      </div>
    </div>
  );
}

export default function Products() {
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [notify, context] = message.useMessage();
  const [params, setParams] = useState({
    page: 0,
    size: 50,
    keyword: "",
    lowStock: new URLSearchParams(location.search).get('lowStock')==='true',
    sort: "id,asc",
  });
  const { data, error, refetch, isFetching } = useProducts(params);
  const filter = (patch) =>
    setParams((current) => ({ ...current, ...patch, page: 0 }));
  const rows = data?.content;
  const [current,setCurrent] = useState(null)
  const [checked,setChecked] = useState([])
  const [grid,setGrid] = useState(null)
  const selected = rows?.find(row => row.id === current) ?? rows?.[0]
  const configure = useCallback((view,provider) => {
    configureProducts(view,provider,setCurrent,setChecked)
  },[])
  const onLoad = useCallback((view,provider) => {
    view.checkAll(false)
    setGrid(view)
    setChecked([])
    const row = view.getCurrent().dataRow
    setCurrent(row >= 0 ? provider.getValue(row,'id') : null)
  },[])
  const gridRows = useMemo(() => rows?.map(row => ({...row,
    createdAt:new Date(row.createdAt),updatedAt:new Date(row.updatedAt),
  })),[rows])
  const metrics = [
    [Package, "Sản phẩm khớp", data?.totalElements],
    [CircleCheck, "Đang bán trên trang", rows?.filter((p) => p.active).length],
    [
      Boxes,
      "Tồn kho trên trang",
      rows?.reduce((sum, row) => sum + row.stockQuantity, 0),
    ],
  ];
  return (
    <>
      {context}
      {editing && (
        <ProductForm
          item={editing}
          onCancel={() => setEditing(null)}
          onSaved={(result) => {
            const keyword = result?.sku || "";
            setSearch(keyword);
            filter({ keyword, category:"",lowStock:false });
            setEditing(null);
            notify.success(result ? "Đã lưu sản phẩm" : "Đã xoá sản phẩm");
          }}
        />
      )}
      <div className={s.heading}>
        <div>
          <h1>Sản phẩm</h1>
          <p>Tra cứu danh mục, giá bán và số lượng tồn tại các kho.</p>
        </div>
        <Space wrap>
          <ImportProducts notify={notify}/>
          <Button
            loading={isFetching}
            onClick={() => refetch()}
            icon={<RefreshCw size={15} />}
          >
            Tải lại
          </Button>
          <Button type="primary" onClick={() => setEditing({})}>
            Thêm sản phẩm
          </Button>
        </Space>
      </div>
      <div className={s.metrics}>
        {metrics.map(([Icon, label, value]) => (
          <div key={label}>
            <Icon size={20} />
            <div>
              {label}
              <strong>{format(value)}</strong>
            </div>
          </div>
        ))}
      </div>
      <section className={s.panel}>
        <div className={s.bar}>
          <ProductFilter {...{search,setSearch,params,filter}}/>
          {params.lowStock && <Button onClick={()=>filter({lowStock:false})}>Bỏ lọc tồn thấp</Button>}
          {selected && <Button onClick={() => setEditing(selected)}>Sửa {selected.sku}</Button>}
        </div>
        {error && (
          <Alert
            type="error"
            message={error.message}
            action={<Button onClick={() => refetch()}>Thử lại</Button>}
          />
        )}
        {!data && isFetching && <Skeleton active />}
        {rows?.length === 0 && <Empty description="Không tìm thấy sản phẩm" />}
        {rows?.length > 0 &&
          (license ? (
            <Suspense fallback={<Skeleton active />}>
              {grid && <ProductToolbar grid={grid} checked={checked} notify={notify} resetPage={() => filter({})}/>}
              <BaseRealGrid fields={fields} columns={columns} rows={gridRows} configure={configure} onLoad={onLoad}/>
            </Suspense>
          ) : (
            <LicenseInfo product={rows[0]} />
          ))}
        {data && <ProductStatus {...{data,isFetching,params,setParams}}/>}
      </section>
    </>
  );
}
