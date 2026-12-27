import { lazy, Suspense, useState } from "react";
import {
  AutoComplete,
  Avatar,
  Breadcrumb,
  Button,
  ConfigProvider,
  Drawer,
  Grid,
  Popover,
  Switch,
  theme,
} from "antd";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Bell,
  BookOpen,
  Boxes,
  ChartColumn,
  ChevronRight,
  CircleGauge,
  ClipboardList,
  Contact,
  Gauge,
  Grid2x2,
  Menu,
  Moon,
  Package,
  PanelLeft,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  Users,
  Wallet,
} from "lucide-react";
import { usePreferences } from "../stores/preferences";
import { license } from "../realgrid/license";
import { workshops } from "../features/workshops/catalog";
import {
  Calculator,
  CalendarDays,
  ChartLine,
  ListChecks,
  Network,
  CalendarCheck,
  Columns2,
} from "lucide-react";
import s from "./Shell.module.css";

const Workshop = lazy(() => import("../features/workshops/Workshop"));
const Products = lazy(() => import("../features/products/pages/Products"));
const Inventory = lazy(() => import("../features/inventory/pages/Inventory"));
const Orders = lazy(() => import("../features/orders/pages/Orders"));
const Customers = lazy(() => import("../features/customers/pages/Customers"));
const Employees = lazy(() => import("../features/employees/pages/Employees"));
const Finance = lazy(() => import("../features/finance/pages/Finance"));
const Dashboard = lazy(() => import("../features/dashboard/pages/Dashboard"));
const Learn = lazy(() => import("../features/learning/pages/Learn"));
const Playground = lazy(() => import("../features/playground/pages/Playground"));
const Coverage = lazy(() => import("../features/coverage/pages/Coverage"));
const Performance = lazy(() => import("../features/performance/pages/Performance"));

const groups = [
  [
    "Vận hành",
    [
      ["Tổng quan", CircleGauge, "/dashboard"],
      ["Sản phẩm", Package, "/products"],
      ["Kho hàng", Boxes, "/inventory"],
      ["Đơn hàng", ClipboardList, "/orders"],
      ["Khách hàng", Users, "/customers"],
      ["Nhân viên", Contact, "/employees"],
      ["Tài chính", Wallet, "/finance"],
    ],
  ],
  [
    "RealGrid Lab",
    [
      ["Trung tâm học tập", BookOpen, "/learn"],
      ["Playground", SlidersHorizontal, "/playground"],
      ["Độ bao phủ", ChartColumn, "/coverage"],
      ["Hiệu năng", Gauge, "/performance"],
    ],
  ],
  [
    "Bảng thực hành",
    workshops
      .slice(0, 7)
      .map(([slug, title], i) => [
        title,
        [
          Calculator,
          CalendarDays,
          ChartLine,
          ListChecks,
          Network,
          CalendarCheck,
          Columns2,
        ][i],
        "/workshops/" + slug,
      ]),
  ],
  [
    "Nghiệp vụ mẫu",
    workshops
      .slice(7, 16)
      .map(([slug, title]) => [title, Grid2x2, "/workshops/" + slug]),
  ],
  [
    "Công cụ học",
    workshops
      .slice(16)
      .map(([slug, title]) => [title, SlidersHorizontal, "/workshops/" + slug]),
  ],
  ["Hệ thống", [["Cài đặt", Settings, "/settings"]]],
];
const pages = groups.flatMap(([, items]) => items).filter((item) => item[2]);
const notice = license
  ? "Đã cấu hình key. Kiểm tra quyền sử dụng trên grid."
  : "Chưa cấu hình license RealGrid2.";

export default function Shell() {
  const { dark, toggle } = usePreferences();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const desktop = Grid.useBreakpoint().lg;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const title = pages.find(
    (item) => item[2] === pathname || pathname.startsWith(item[2] + "/"),
  )?.[0];
  const nav = (
    <nav className={s.nav} aria-label="Điều hướng">
      <div className={s.brand}>
        <Grid2x2 size={26} />
        RealGrid <span>LAB</span>
      </div>
      {groups.map(([group, items]) => (
        <section key={group}>
          <h3>{group}</h3>
          {items.map(([name, Icon, path]) =>
            path ? (
              <Link
                key={name}
                to={path}
                aria-current={
                  pathname === path || pathname.startsWith(path + "/")
                    ? "page"
                    : undefined
                }
                onClick={() => setOpen(false)}
              >
                <Icon />
                {name}
                {pathname === path && <ChevronRight />}
              </Link>
            ) : (
              <span key={name} title="Chưa triển khai" aria-disabled="true">
                <Icon />
                {name}
              </span>
            ),
          )}
        </section>
      ))}
    </nav>
  );
  return (
    <ConfigProvider
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: "#087f72",
          borderRadius: 8,
          fontFamily: "Segoe UI, sans-serif",
        },
      }}
    >
      <div className={s.frame} data-dark={dark}>
        {desktop ? (
          nav
        ) : (
          <Drawer
            placement="left"
            open={open}
            onClose={() => setOpen(false)}
            width={250}
            styles={{ body: { padding: 0 } }}
            closable={false}
          >
            {nav}
          </Drawer>
        )}
        <div className={s.workspace}>
          <header className={s.top}>
            {desktop ? (
              <PanelLeft size={18} />
            ) : (
              <Button
                aria-label="Mở menu"
                icon={<Menu size={18} />}
                onClick={() => setOpen(true)}
              />
            )}
            <Breadcrumb items={[{ title: "Enterprise Lab" }, { title }]} />
            <AutoComplete
              className={s.find}
              value={search}
              onChange={setSearch}
              placeholder={
                <>
                  <Search size={14} /> Tìm trang
                </>
              }
              options={pages.map(([value]) => ({ value }))}
              filterOption={(v, o) =>
                o.value.toLowerCase().includes(v.toLowerCase())
              }
              onSelect={(v) => {
                navigate(pages.find((p) => p[0] === v)[2]);
                setSearch("");
              }}
            />
            <Popover content={notice} trigger="click">
              <Button
                type="text"
                aria-label="Thông báo"
                icon={<Bell size={18} />}
              />
            </Popover>
            <Button
              type="text"
              aria-label="Đổi giao diện"
              onClick={toggle}
              icon={dark ? <Sun size={18} /> : <Moon size={18} />}
            />
            <Avatar style={{ background: "#16675f" }}>RG</Avatar>
          </header>
          <main className={s.main}>
            <Routes>
              {workshops.map((entry) => (
                <Route
                  key={entry[0]}
                  path={"/workshops/" + entry[0]}
                  element={
                    license ? (
                      <Suspense fallback="Đang tải…">
                        <Workshop key={entry[0]} entry={entry} />
                      </Suspense>
                    ) : (
                      <p>Cần license RealGrid.</p>
                    )
                  }
                />
              ))}
              <Route
                path="/dashboard"
                element={
                  <Suspense fallback="Đang tải…">
                    <Dashboard />
                  </Suspense>
                }
              />
              {Object.entries({
                "/learn/:id?": Learn,
                "/playground": Playground,
                "/coverage": Coverage,
                "/performance": Performance,
                "/customers": Customers,
                "/employees": Employees,
                "/finance": Finance,
              }).map(([path, Page]) => (
                <Route
                  key={path}
                  path={path}
                  element={
                    license ? (
                      <Suspense fallback="Đang tải…">
                        <Page />
                      </Suspense>
                    ) : (
                      <p>Cần license RealGrid.</p>
                    )
                  }
                />
              ))}
              <Route
                path="/products"
                element={
                  <Suspense fallback="Đang tải…">
                    <Products />
                  </Suspense>
                }
              />
              <Route
                path="/inventory"
                element={
                  <Suspense fallback="Đang tải…">
                    <Inventory />
                  </Suspense>
                }
              />
              <Route
                path="/orders/:id?"
                element={
                  license ? (
                    <Suspense fallback="Đang tải…">
                      <Orders />
                    </Suspense>
                  ) : (
                    <p>Cần license RealGrid để xem đơn hàng.</p>
                  )
                }
              />
              <Route
                path="/settings"
                element={
                  <>
                    <h1>Cài đặt</h1>
                    <p>{notice}</p>
                    <Switch
                      checked={dark}
                      onChange={toggle}
                      aria-label="Giao diện tối"
                    />{" "}
                    Giao diện tối
                  </>
                }
              />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </ConfigProvider>
  );
}
