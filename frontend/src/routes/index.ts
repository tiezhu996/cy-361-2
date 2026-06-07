import type { ReactNode } from "react";
import { DashboardOutlined, AppstoreOutlined, CalendarOutlined, HistoryOutlined, BarChartOutlined } from "@ant-design/icons";
import * as React from "react";

export interface RouteConfig {
  path: string;
  label: string;
  icon: ReactNode;
}

export const routes: RouteConfig[] = [
  { path: "/", label: "运营总览", icon: React.createElement(DashboardOutlined) },
  { path: "/equipments", label: "设备档案", icon: React.createElement(AppstoreOutlined) },
  { path: "/maintenance-plans", label: "维护计划", icon: React.createElement(CalendarOutlined) },
  { path: "/maintenance-records", label: "维护记录", icon: React.createElement(HistoryOutlined) },
  { path: "/analytics", label: "数据分析", icon: React.createElement(BarChartOutlined) },
];

