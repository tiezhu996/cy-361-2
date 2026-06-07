import { useState, useEffect } from "react";
import {
  Table,
  Button,
  Tag,
  Select,
  Space,
  Card,
  Modal,
  Form,
  Input,
  DatePicker,
  message,
  Popconfirm,
  Typography,
  Descriptions,
  Tooltip,
  Divider,
} from "antd";
import {
  PlusOutlined,
  CheckOutlined,
  CloseOutlined,
  StopOutlined,
  FileTextOutlined,
  HistoryOutlined,
  PlayCircleOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  fetchMaintenanceRecords,
  fetchEquipments,
  fetchMaintenancePlans,
  createMaintenanceRecord,
  completeMaintenanceRecord,
  cancelMaintenanceRecord,
  deleteMaintenanceRecord,
} from "../api/client";
import type {
  MaintenanceRecord,
  MaintenanceRecordStatus,
  CreateMaintenanceRecordDto,
  CompleteMaintenanceRecordDto,
  Equipment,
  MaintenancePlan,
} from "../types";
import {
  MAINTENANCE_RECORD_STATUS_LABELS,
  MAINTENANCE_RECORD_STATUS_COLORS,
  MAINTENANCE_TYPE_LABELS,
  EQUIPMENT_STATUS_LABELS,
} from "../types";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface RecordFormProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  equipments: Equipment[];
  plans: MaintenancePlan[];
}

function CreateRecordForm({ open, onCancel, onSuccess, equipments, plans }: RecordFormProps) {
  const [form] = Form.useForm<any>();
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<number | undefined>();

  const equipmentPlans = plans.filter((p) => p.equipmentId === selectedEquipmentId);

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setSelectedEquipmentId(undefined);
    }
  }, [open, form]);

  const handleSubmit = async (values: any) => {
    try {
      const dto: CreateMaintenanceRecordDto = {
        ...values,
        startTime: dayjs(values.startTime).format("YYYY-MM-DD HH:mm:ss"),
        endTime: values.endTime ? dayjs(values.endTime).format("YYYY-MM-DD HH:mm:ss") : undefined,
      };
      await createMaintenanceRecord(dto);
      message.success("维护记录创建成功");
      onSuccess();
    } catch (error) {
      message.error("维护记录创建失败");
    }
  };

  return (
    <Modal
      title="新增维护记录"
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnClose
      width={560}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{ maintenanceType: "unscheduled", status: "in_progress" }}
      >
        <Form.Item
          name="equipmentId"
          label="选择设备"
          rules={[{ required: true, message: "请选择设备" }]}
        >
          <Select
            placeholder="请选择设备"
            showSearch
            optionFilterProp="children"
            onChange={(value) => setSelectedEquipmentId(value)}
          >
            {equipments.map((eq) => (
              <Option key={eq.id} value={eq.id}>
                [{eq.equipmentNo}] {eq.name}
                <Tag
                  color={eq.status === "maintenance" ? "warning" : "success"}
                  style={{ marginLeft: 8 }}
                >
                  {EQUIPMENT_STATUS_LABELS[eq.status]}
                </Tag>
              </Option>
            ))}
          </Select>
        </Form.Item>

        {selectedEquipmentId && equipmentPlans.length > 0 && (
          <Form.Item name="planId" label="关联维护计划">
            <Select placeholder="选择关联的维护计划（可选）" allowClear>
              {equipmentPlans.map((plan) => (
                <Option key={plan.id} value={plan.id}>
                  {plan.cycleType === "weekly"
                    ? "周检"
                    : plan.cycleType === "monthly"
                    ? "月检"
                    : plan.cycleType === "quarterly"
                    ? "季检"
                    : "年检"}
                  {plan.nextMaintenanceDate &&
                    ` - 下次: ${dayjs(plan.nextMaintenanceDate).format("YYYY-MM-DD")}`}
                </Option>
              ))}
            </Select>
          </Form.Item>
        )}

        <Form.Item
          name="maintenanceType"
          label="维护类型"
          rules={[{ required: true, message: "请选择维护类型" }]}
        >
          <Select placeholder="请选择维护类型">
            <Option value="scheduled">计划内维护</Option>
            <Option value="unscheduled">计划外维护</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="startTime"
          label="开始时间"
          rules={[{ required: true, message: "请选择开始时间" }]}
        >
          <DatePicker
            showTime
            style={{ width: "100%" }}
            placeholder="请选择开始时间"
          />
        </Form.Item>

        <Form.Item
          name="content"
          label="维护内容"
          rules={[{ required: true, message: "请填写维护内容" }]}
        >
          <TextArea rows={3} placeholder="请描述维护内容" />
        </Form.Item>

        <Form.Item name="replacedParts" label="更换耗材">
          <TextArea rows={2} placeholder="请填写更换的耗材（可选）" />
        </Form.Item>

        <Form.Item
          name="maintainer"
          label="维护人"
          rules={[{ required: true, message: "请填写维护人" }]}
        >
          <Select placeholder="请选择维护人">
            <Option value="张工">张工</Option>
            <Option value="李工">李工</Option>
            <Option value="王工">王工</Option>
            <Option value="管理员">管理员</Option>
          </Select>
        </Form.Item>

        <Form.Item name="status" label="状态">
          <Select placeholder="请选择状态">
            <Option value="in_progress">进行中</Option>
            <Option value="completed">已完成</Option>
          </Select>
        </Form.Item>

        {form.getFieldValue("status") === "completed" && (
          <Form.Item
            name="endTime"
            label="结束时间"
            rules={[{ required: true, message: "完成记录请填写结束时间" }]}
          >
            <DatePicker
              showTime
              style={{ width: "100%" }}
              placeholder="请选择结束时间"
            />
          </Form.Item>
        )}

        <Form.Item name="remark" label="备注">
          <TextArea rows={2} placeholder="备注信息（可选）" />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">
              创建
            </Button>
            <Button onClick={onCancel}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}

interface CompleteFormProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  record: MaintenanceRecord | null;
}

function CompleteRecordForm({ open, onCancel, onSuccess, record }: CompleteFormProps) {
  const [form] = Form.useForm<any>();

  useEffect(() => {
    if (record && open) {
      form.setFieldsValue({
        content: record.content,
        replacedParts: record.replacedParts || undefined,
        remark: record.remark || undefined,
        endTime: dayjs(),
      });
    }
  }, [record, open, form]);

  const handleSubmit = async (values: any) => {
    if (!record) return;
    try {
      const dto = {
        ...values,
        endTime: dayjs(values.endTime).format("YYYY-MM-DD HH:mm:ss"),
      };
      await completeMaintenanceRecord(record.id, dto);
      message.success("维护完成，设备状态已恢复为可用");
      onSuccess();
    } catch (error) {
      message.error("操作失败");
    }
  };

  return (
    <Modal
      title="完成维护"
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnClose
      width={520}
    >
      {record && (
        <div style={{ marginBottom: 16 }}>
          <Descriptions size="small" column={1} bordered>
            <Descriptions.Item label="设备">
              {record.equipment?.name || record.equipmentId}
            </Descriptions.Item>
            <Descriptions.Item label="维护人">{record.maintainer}</Descriptions.Item>
            <Descriptions.Item label="开始时间">
              {dayjs(record.startTime).format("YYYY-MM-DD HH:mm")}
            </Descriptions.Item>
          </Descriptions>
        </div>
      )}
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Form.Item
          name="endTime"
          label="结束时间"
          rules={[{ required: true, message: "请选择结束时间" }]}
        >
          <DatePicker
            showTime
            style={{ width: "100%" }}
            placeholder="请选择结束时间"
          />
        </Form.Item>

        <Form.Item
          name="content"
          label="维护内容详情"
          rules={[{ required: true, message: "请填写维护内容" }]}
        >
          <TextArea rows={3} placeholder="请详细描述维护内容" />
        </Form.Item>

        <Form.Item name="replacedParts" label="更换耗材">
          <TextArea rows={2} placeholder="如有更换耗材请填写" />
        </Form.Item>

        <Form.Item name="remark" label="备注">
          <TextArea rows={2} placeholder="其他备注信息" />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" icon={<CheckOutlined />} htmlType="submit">
              确认完成
            </Button>
            <Button onClick={onCancel}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default function MaintenanceRecordList() {
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [plans, setPlans] = useState<MaintenancePlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterEquipment, setFilterEquipment] = useState<number | undefined>();
  const [filterStatus, setFilterStatus] = useState<MaintenanceRecordStatus | undefined>();
  const [filterType, setFilterType] = useState<"scheduled" | "unscheduled" | undefined>();
  const [createFormOpen, setCreateFormOpen] = useState(false);
  const [completeFormOpen, setCompleteFormOpen] = useState(false);
  const [completingRecord, setCompletingRecord] = useState<MaintenanceRecord | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<MaintenanceRecord | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [recordsData, equipmentsData, plansData] = await Promise.all([
        fetchMaintenanceRecords(filterEquipment, filterStatus, filterType),
        fetchEquipments(),
        fetchMaintenancePlans(),
      ]);
      setRecords(recordsData);
      setEquipments(equipmentsData);
      setPlans(plansData);
    } catch (error) {
      message.error("加载维护记录失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterEquipment, filterStatus, filterType]);

  const handleComplete = (record: MaintenanceRecord) => {
    setCompletingRecord(record);
    setCompleteFormOpen(true);
  };

  const handleCancelRecord = async (id: number, remark?: string) => {
    try {
      await cancelMaintenanceRecord(id, remark);
      message.success("维护已取消");
      loadData();
    } catch (error) {
      message.error("取消失败");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMaintenanceRecord(id);
      message.success("删除成功");
      loadData();
    } catch (error) {
      message.error("删除失败");
    }
  };

  const handleViewDetail = (record: MaintenanceRecord) => {
    setViewingRecord(record);
    setDetailModalOpen(true);
  };

  const calculateDuration = (start: string, end: string | null) => {
    if (!end) return "-";
    const diff = dayjs(end).diff(dayjs(start), "minute");
    const hours = Math.floor(diff / 60);
    const minutes = diff % 60;
    return `${hours}小时${minutes}分钟`;
  };

  const columns: ColumnsType<MaintenanceRecord> = [
    {
      title: "设备信息",
      key: "equipment",
      width: 180,
      render: (_, record) =>
        record.equipment ? (
          <div>
            <div style={{ fontWeight: 500 }}>{record.equipment.name}</div>
            <div style={{ color: "#999", fontSize: 12 }}>{record.equipment.equipmentNo}</div>
          </div>
        ) : (
          `设备ID: ${record.equipmentId}`
        ),
    },
    {
      title: "维护类型",
      dataIndex: "maintenanceType",
      key: "maintenanceType",
      width: 100,
      render: (type) => (
        <Tag color={type === "scheduled" ? "blue" : "orange"}>
          {MAINTENANCE_TYPE_LABELS[type as keyof typeof MAINTENANCE_TYPE_LABELS]}
        </Tag>
      ),
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status: MaintenanceRecordStatus) => {
        const icon =
          status === "in_progress" ? (
            <PlayCircleOutlined spin />
          ) : status === "completed" ? (
            <CheckOutlined />
          ) : (
            <StopOutlined />
          );
        return (
          <Tag color={MAINTENANCE_RECORD_STATUS_COLORS[status]} icon={icon}>
            {MAINTENANCE_RECORD_STATUS_LABELS[status]}
          </Tag>
        );
      },
    },
    {
      title: "维护时间",
      key: "time",
      width: 220,
      render: (_, record) => (
        <div>
          <div>
            <ClockCircleOutlined style={{ color: "#999" }} />
            <span style={{ marginLeft: 4 }}>
              {dayjs(record.startTime).format("YYYY-MM-DD HH:mm")}
            </span>
          </div>
          {record.endTime && (
            <div style={{ color: "#999", fontSize: 12, marginTop: 2 }}>
              至 {dayjs(record.endTime).format("MM-DD HH:mm")}
            </div>
          )}
          <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
            耗时: {calculateDuration(record.startTime, record.endTime)}
          </div>
        </div>
      ),
    },
    {
      title: "维护内容",
      dataIndex: "content",
      key: "content",
      ellipsis: true,
      width: 200,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      ),
    },
    {
      title: "维护人",
      dataIndex: "maintainer",
      key: "maintainer",
      width: 80,
    },
    {
      title: "操作",
      key: "actions",
      width: 200,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<FileTextOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === "in_progress" && (
            <Button
              type="primary"
              size="small"
              icon={<CheckOutlined />}
              onClick={() => handleComplete(record)}
            >
              完成
            </Button>
          )}
          {record.status === "in_progress" && (
            <Popconfirm
              title="确定取消本次维护?"
              description="取消后设备状态将恢复（如无其他进行中的维护）"
              onConfirm={() => handleCancelRecord(record.id)}
              okText="确定取消"
              cancelText="再想想"
              okButtonProps={{ danger: true }}
            >
              <Button type="link" size="small" danger icon={<CloseOutlined />}>
                取消
              </Button>
            </Popconfirm>
          )}
          {record.status !== "in_progress" && (
            <Popconfirm
              title="确定删除该记录?"
              onConfirm={() => handleDelete(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link" size="small" danger>
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const stats = {
    total: records.length,
    inProgress: records.filter((r) => r.status === "in_progress").length,
    completed: records.filter((r) => r.status === "completed").length,
    scheduled: records.filter((r) => r.maintenanceType === "scheduled").length,
  };

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space size="large">
          <div>
            <Text type="secondary">维护记录总数</Text>
            <Title level={3} style={{ margin: 0 }}>
              {stats.total}
            </Title>
          </div>
          <Divider type="vertical" />
          <div>
            <Text type="secondary">进行中</Text>
            <Title level={3} style={{ margin: 0, color: "#1890ff" }}>
              {stats.inProgress}
            </Title>
          </div>
          <Divider type="vertical" />
          <div>
            <Text type="secondary">已完成</Text>
            <Title level={3} style={{ margin: 0, color: "#52c41a" }}>
              {stats.completed}
            </Title>
          </div>
          <Divider type="vertical" />
          <div>
            <Text type="secondary">计划内维护</Text>
            <Title level={3} style={{ margin: 0, color: "#722ed1" }}>
              {stats.scheduled}
            </Title>
          </div>
        </Space>
      </Card>

      <Card
        title={
          <Space>
            <HistoryOutlined />
            <span>维护记录管理</span>
          </Space>
        }
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateFormOpen(true)}>
            新增记录
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Select
            placeholder="筛选设备"
            allowClear
            style={{ width: 280 }}
            showSearch
            optionFilterProp="children"
            value={filterEquipment}
            onChange={(value) => setFilterEquipment(value)}
          >
            {equipments.map((eq) => (
              <Option key={eq.id} value={eq.id}>
                [{eq.equipmentNo}] {eq.name}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="维护状态"
            allowClear
            style={{ width: 140 }}
            value={filterStatus}
            onChange={(value) => setFilterStatus(value)}
          >
            <Option value="in_progress">进行中</Option>
            <Option value="completed">已完成</Option>
            <Option value="cancelled">已取消</Option>
          </Select>
          <Select
            placeholder="维护类型"
            allowClear
            style={{ width: 140 }}
            value={filterType}
            onChange={(value) => setFilterType(value)}
          >
            <Option value="scheduled">计划内</Option>
            <Option value="unscheduled">计划外</Option>
          </Select>
          <Button onClick={loadData}>刷新</Button>
        </Space>

        <Table
          columns={columns}
          dataSource={records}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1100 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <CreateRecordForm
        open={createFormOpen}
        onCancel={() => setCreateFormOpen(false)}
        onSuccess={() => {
          setCreateFormOpen(false);
          loadData();
        }}
        equipments={equipments}
        plans={plans}
      />

      <CompleteRecordForm
        open={completeFormOpen}
        onCancel={() => setCompleteFormOpen(false)}
        onSuccess={() => {
          setCompleteFormOpen(false);
          setCompletingRecord(null);
          loadData();
        }}
        record={completingRecord}
      />

      <Modal
        title="维护记录详情"
        open={detailModalOpen}
        onCancel={() => setDetailModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalOpen(false)}>
            关闭
          </Button>,
        ]}
        width={600}
      >
        {viewingRecord && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="设备">
              {viewingRecord.equipment?.name || `ID: ${viewingRecord.equipmentId}`}
            </Descriptions.Item>
            <Descriptions.Item label="设备编号">
              {viewingRecord.equipment?.equipmentNo || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="维护类型">
              <Tag color={viewingRecord.maintenanceType === "scheduled" ? "blue" : "orange"}>
                {MAINTENANCE_TYPE_LABELS[viewingRecord.maintenanceType]}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={MAINTENANCE_RECORD_STATUS_COLORS[viewingRecord.status]}>
                {MAINTENANCE_RECORD_STATUS_LABELS[viewingRecord.status]}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="开始时间">
              {dayjs(viewingRecord.startTime).format("YYYY-MM-DD HH:mm:ss")}
            </Descriptions.Item>
            <Descriptions.Item label="结束时间">
              {viewingRecord.endTime
                ? dayjs(viewingRecord.endTime).format("YYYY-MM-DD HH:mm:ss")
                : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="维护时长">
              {calculateDuration(viewingRecord.startTime, viewingRecord.endTime)}
            </Descriptions.Item>
            <Descriptions.Item label="维护人">{viewingRecord.maintainer}</Descriptions.Item>
            <Descriptions.Item label="维护内容">
              <Text style={{ whiteSpace: "pre-wrap" }}>{viewingRecord.content}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="更换耗材">
              {viewingRecord.replacedParts || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="备注">{viewingRecord.remark || "-"}</Descriptions.Item>
            <Descriptions.Item label="关联计划">
              {viewingRecord.planId ? `计划 #${viewingRecord.planId}` : "无"}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
