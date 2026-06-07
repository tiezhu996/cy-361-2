import { useEffect, useState } from "react";
import { Button, Typography, Tag } from "antd";
import { ApiOutlined } from "@ant-design/icons";
import { fetchOverview } from "../api/client";
import { REQUEST_MESSAGES } from "../constants/messages";
import { createFallbackOverview } from "../state/dashboard";
import type { OverviewResponse } from "../types";
import { FeatureStrip } from "../components/FeatureStrip";
import { MetricGrid } from "../components/MetricGrid";
import { OperationsTable } from "../components/OperationsTable";

const { Title } = Typography;

export default function Dashboard() {
  const [overview, setOverview] = useState<OverviewResponse>(createFallbackOverview());
  const [notice, setNotice] = useState(REQUEST_MESSAGES.overviewFallback);

  useEffect(() => {
    fetchOverview()
      .then((payload) => {
        setOverview(payload);
        setNotice("后端服务已联通，当前展示实时接口数据。");
      })
      .catch(() => setNotice(REQUEST_MESSAGES.overviewFallback));
  }, []);

  return (
    <div>
      <section className="lead-grid">
        <article className="hero-panel">
          <Tag color="green">{notice}</Tag>
          <Title level={2} style={{ marginTop: 16 }}>
            {overview.appName}
          </Title>
          <p style={{ fontSize: 16, color: "#666" }}>{overview.description}</p>
          <Button
            type="primary"
            icon={<ApiOutlined />}
            href={REQUEST_MESSAGES.healthPath}
            style={{ marginTop: 8 }}
          >
            API Health
          </Button>
        </article>
        <MetricGrid items={overview.kpis} />
      </section>
      <FeatureStrip items={overview.features} />
      <section className="work-panel">
        <Title level={3} style={{ marginBottom: 16 }}>
          运营任务流
        </Title>
        <OperationsTable records={overview.records} />
      </section>
    </div>
  );
}
