import { useState, useEffect } from "react";
import { ConfigProvider, Layout, Menu, Typography, theme, message } from "antd";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { APP_CODE, APP_NAME, APP_THEME } from "./constants/app";
import { routes } from "./routes";
import Dashboard from "./pages/Dashboard";
import EquipmentList from "./pages/EquipmentList";
import MaintenancePlanList from "./pages/MaintenancePlanList";
import MaintenanceRecordList from "./pages/MaintenanceRecordList";
import "./styles/app.css";

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const selectedKey = routes.find((r) => r.path === location.pathname)?.path || "/";

  const handleMenuClick = (path: string) => {
    navigate(path);
  };

  return (
    <Layout className="app-layout" style={{ minHeight: "100vh" }}>
      <Header className="topbar" style={{ padding: "0 24px" }}>
        <div className="brand-block">
          <span className="brand-code">{APP_CODE}</span>
          <Title level={4} style={{ margin: 0, color: "#fff" }}>
            {APP_NAME}
          </Title>
        </div>
      </Header>
      <Layout>
        <Sider
          theme="light"
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={220}
          style={{
            borderRight: "1px solid #f0f0f0",
          }}
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            style={{ height: "100%", borderRight: 0, paddingTop: 16 }}
            items={routes.map((route) => ({
              key: route.path,
              icon: route.icon,
              label: route.label,
              onClick: () => handleMenuClick(route.path),
            }))}
          />
        </Sider>
        <Content
          className="main-content"
          style={{
            padding: 24,
            background: "#f5f5f5",
            minHeight: "calc(100vh - 64px)",
          }}
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/equipments" element={<EquipmentList />} />
            <Route path="/maintenance-plans" element={<MaintenancePlanList />} />
            <Route path="/maintenance-records" element={<MaintenanceRecordList />} />
            <Route
              path="/analytics"
              element={
                <div style={{ padding: 24, background: "#fff", borderRadius: 8 }}>
                  <h2>数据分析</h2>
                  <p>该功能正在开发中...</p>
                </div>
              }
            />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

export default function App() {
  useEffect(() => {
    message.config({
      top: 60,
      duration: 2,
      maxCount: 3,
    });
  }, []);

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: APP_THEME.accent,
          colorText: APP_THEME.ink,
          colorBgBase: APP_THEME.paper,
          borderRadius: 8,
        },
      }}
    >
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ConfigProvider>
  );
}
