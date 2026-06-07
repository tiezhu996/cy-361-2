import { useState, useEffect } from "react";
import {
  Table,
  Button,
  Tag,
  Select,
  Switch,
  Space,
  Card,
  Modal,
  Form,
  InputNumber,
  DatePicker,
  message,
  Popconfirm,
  Typography,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  fetchMaintenancePlans,
  fetchEquipments,
  createMaintenancePlan,
  updateMaintenancePlan,
  deleteMaintenancePlan,
  createMaintenanceRecord,
} from "../api/client";
import type { MaintenancePlan, CreateMaintenancePlanDto, UpdateMaintenancePlanDto, CycleType } from "../types";
import { CYCLE_TYPE_LABELS, EQUIPMENT_STATUS_LABELS } from "../types";
import dayjs from "dayjs";

const { Title } = Typography;
const { Option } = Select;

interface PlanFormProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  plan?: MaintenancePlan | null;
  equipments: Array<{ id: number; name: string; equipmentNo: string }>;
}

function PlanForm({ open, onCancel, onSuccess, plan, equipments }: PlanFormProps) {
  const [form] = Form.useForm<any>();

  useEffect(() => {
    if (plan) {
      form.setFieldsValue({
        ...plan,
        startDate: plan.startDate ? dayjs(plan.startDate) : undefined,
        nextMaintenanceDate: plan.nextMaintenanceDate ? dayjs(plan.nextMaintenanceDate) : undefined,
      });
    } else {
      form.resetFields();
    }
  }, [plan, form]);

  const handleSubmit = async (values: any) => {
    try {
      const dto: CreateMaintenancePlanDto = {
        ...values,
        startDate: dayjs(values.startDate).format("YYYY-MM-DD"),
        nextMaintenanceDate: values.nextMaintenanceDate
          ? dayjs(values.nextMaintenanceDate).format("YYYY-MM-DD")
          : undefined,
        createdBy: values.createdBy || "管理员",
      };
      if (plan) {
        await updateMaintenancePlan(plan.id, dto as UpdateMaintenancePlanDto);
        message.success("维护计划更新成功");
      } else {
        await createMaintenancePlan(dto);
        message.success("维护计划创建成功");
      }
      onSuccess();
    } catch (error) {
      message.error(plan ? "维护计划更新失败" : "维护计划创建失败");
    }
  };

  const cycleTypeOptions = [
    { value: "weekly" as CycleType, label: "每周", dayLabel: "星期几 (1-7)", dayPlaceholder: "1=周一, 7=周日" },
    { value: "monthly" as CycleType, label: "每月", dayLabel: "每月几号", dayPlaceholder: "1-31" },
    { value: "quarterly" as CycleType, label: "每季度", dayLabel: "季内几号", dayPlaceholder: "1-31" },
    { value: "yearly" as CycleType, label: "每年", dayLabel: "年内第几天", dayPlaceholder: "1-366" },
  ];

  const [cycleType, setCycleType] = useState<CycleType>(plan?.cycleType || "monthly");

  const currentCycle = cycleTypeOptions.find((c) => c.value === cycleType);

  return (
    <Modal
      title={plan ? "编辑维护计划" : "新增维护计划"}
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
        initialValues={{
          isEnabled: true,
          durationHours: 4,
          cycleType: "monthly",
          createdBy: "管理员",
        }}
      >
        <Form.Item
          name="equipmentId"
          label="选择设备"
          rules={[{ required: true, message: "请选择设备" }]}
        >
          <Select placeholder="请选择要设置维护计划的设备" showSearch optionFilterProp="children">
            {equipments.map((eq) => (
              <Option key={eq.id} value={eq.id}>
                [{eq.equipmentNo}] {eq.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="cycleType"
          label="维护周期"
          rules={[{ required: true, message: "请选择维护周期" }]}
        >
          <Select
            placeholder="请选择维护周期"
            onChange={(value) => setCycleType(value)}
          >
            {cycleTypeOptions.map((c) => (
              <Option key={c.value} value={c.value}>
                {c.label}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item name="cycleDay" label={currentCycle?.dayLabel || "周期日"}>
          <InputNumber
            min={1}
            max={cycleType === "yearly" ? 366 : cycleType === "weekly" ? 7 : 31}
            placeholder={currentCycle?.dayPlaceholder}
            style={{ width: "100%" }}
          />
        </Form.Item>

        <Form.Item
          name="startDate"
          label="计划起始日期"
          rules={[{ required: true, message: "请选择起始日期" }]}
        >
          <DatePicker style={{ width: "100%" }} placeholder="请选择计划起始日期" />
        </Form.Item>

        <Form.Item name="nextMaintenanceDate" label="下次维护日期">
          <DatePicker
            style={{ width: "100%" }}
            placeholder="不填则根据周期自动计算"
          />
        </Form.Item>

        <Form.Item name="durationHours" label="预计维护时长(小时)">
          <InputNumber min={1} max={168} style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item name="createdBy" label="创建人">
          <Select placeholder="请选择创建人">
            <Option value="管理员">管理员</Option>
            <Option value="张工">张工</Option>
            <Option value="李工">李工</Option>
            <Option value="王工">王工</Option>
          </Select>
        </Form.Item>

        <Form.Item name="isEnabled" label="启用计划" valuePropName="checked">
          <Switch defaultChecked />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">
              {plan ? "更新" : "创建"}
            </Button>
            <Button onClick={onCancel}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default function MaintenancePlanList() {
  const [plans, setPlans] = useState<MaintenancePlan[]>([]);
  const [equipments, setEquipments] = useState<Array<{ id: number; name: string; equipmentNo: string; status: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [filterEquipment, setFilterEquipment] = useState<number | undefined>();
  const [filterEnabled, setFilterEnabled] = useState<boolean | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MaintenancePlan | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [plansData, equipmentsData] = await Promise.all([
        fetchMaintenancePlans(filterEquipment, filterEnabled),
        fetchEquipments(),
      ]);
      setPlans(plansData);
      setEquipments(equipmentsData);
    } catch (error) {
      message.error("加载维护计划失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterEquipment, filterEnabled]);

  const handleCreate = () => {
    setEditingPlan(null);
    setFormOpen(true);
  };

  const handleEdit = (plan: MaintenancePlan) => {
    setEditingPlan(plan);
    setFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMaintenancePlan(id);
      message.success("删除成功");
      loadData();
    } catch (error) {
      message.error("删除失败");
    }
  };

  const handleToggleEnabled = async (plan: MaintenancePlan) => {
    try {
      await updateMaintenancePlan(plan.id, { isEnabled: !plan.isEnabled });
      message.success(plan.isEnabled ? "已停用计划" : "已启用计划");
      loadData();
    } catch (error) {
      message.error("操作失败");
    }
  };

  const handleStartMaintenance = async (plan: MaintenancePlan) => {
    try {
      const startTime = new Date();
      await createMaintenanceRecord({
        equipmentId: plan.equipmentId,
        planId: plan.id,
        maintenanceType: "scheduled",
        startTime: startTime.toISOString(),
        content: `手动开始维护 - ${CYCLE_TYPE_LABELS[plan.cycleType]}`,
        maintainer: plan.createdBy,
        status: "in_progress",
      });
      message.success("已开始维护，设备状态已更新为维护中");
      loadData();
    } catch (error) {
      message.error("开始维护失败");
    }
  };

  const columns: ColumnsType<MaintenancePlan> = [
    {
      title: "设备信息",
      key: "equipment",
      width: 200,
      render: (_, record) =>
        record.equipment ? (
          <div>
            <div style={{ fontWeight: 500 }}>{record.equipment.name}</div>
            <div style={{ color: "#999", fontSize: 12 }}>{record.equipment.equipmentNo}</div>
            <Tag
              color={record.equipment.status === "maintenance" ? "warning" : "success"}
              style={{ marginTop: 4 }}
            >
              {EQUIPMENT_STATUS_LABELS[record.equipment.status as keyof typeof EQUIPMENT_STATUS_LABELS]}
            </Tag>
          </div>
        ) : (
          "-"
        ),
    },
    {
      title: "维护周期",
      key: "cycle",
      width: 140,
      render: (_, record) => (
        <div>
          <Tag color="purple">{CYCLE_TYPE_LABELS[record.cycleType]}</Tag>
          {record.cycleDay !== null && (
            <div style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
              {record.cycleType === "weekly" ? `星期${record.cycleDay}` : `第${record.cycleDay}天`}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "上次维护",
      dataIndex: "lastMaintenanceDate",
      key: "lastMaintenanceDate",
      width: 120,
      render: (text) =>
        text ? (
          <div>
            <div>{dayjs(text).format("YYYY-MM-DD")}</div>
            <CheckCircleOutlined style={{ color: "#52c41a", fontSize: 12 }} />
            <span style={{ color: "#52c41a", fontSize: 12, marginLeft: 4 }}>已完成</span>
          </div>
        ) : (
          <Tag color="default">暂无</Tag>
        ),
    },
    {
      title: "下次维护",
      dataIndex: "nextMaintenanceDate",
      key: "nextMaintenanceDate",
      width: 140,
      render: (text, record) => {
        if (!text) return <Tag color="default">未设置</Tag>;
        const nextDate = dayjs(text);
        const today = dayjs().startOf("day");
        const diffDays = nextDate.diff(today, "day");
        let color = "green";
        let icon = <ClockCircleOutlined />;
        let statusText = `${diffDays}天后`;
        if (diffDays < 0) {
          color = "red";
          icon = <CloseCircleOutlined />;
          statusText = "已逾期";
        } else if (diffDays === 0) {
          color = "orange";
          icon = <PlayCircleOutlined />;
          statusText = "今天";
        } else if (diffDays <= 3) {
          color = "gold";
          statusText = `${diffDays}天后`;
        }
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{nextDate.format("YYYY-MM-DD")}</div>
            <Tag color={color} icon={icon}>
              {statusText}
            </Tag>
            <div style={{ fontSize: 12, color: "#999", marginTop: 2 }}>
              预计 {record.durationHours} 小时
            </div>
          </div>
        );
      },
    },
    {
      title: "计划状态",
      key: "status",
      width: 100,
      render: (_, record) => (
        <Switch
          checked={record.isEnabled}
          onChange={() => handleToggleEnabled(record)}
          checkedChildren="启用"
          unCheckedChildren="停用"
        />
      ),
    },
    {
      title: "创建人",
      dataIndex: "createdBy",
      key: "createdBy",
      width: 80,
    },
    {
      title: "操作",
      key: "actions",
      width: 200,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          {record.isEnabled && record.nextMaintenanceDate &&
            dayjs(record.nextMaintenanceDate).diff(dayjs().startOf("day"), "day") <= 0 &&
            record.equipment?.status !== "maintenance" && (
              <Tooltip title="立即开始维护">
                <Button
                  type="primary"
                  size="small"
                  icon={<PlayCircleOutlined />}
                  onClick={() => handleStartMaintenance(record)}
                >
                  开始
                </Button>
              </Tooltip>
            )}
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该维护计划?"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const equipmentOptions = equipments.map((eq) => ({
    label: `[${eq.equipmentNo}] ${eq.name}`,
    value: eq.id,
  }));

  return (
    <div>
      <Card
        title={
          <Space>
            <Title level={4} style={{ margin: 0 }}>
              维护计划管理
            </Title>
            <Tag color="blue">管理员功能</Tag>
          </Space>
        }
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增维护计划
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Select
            placeholder="筛选设备"
            allowClear
            style={{ width: 280 }}
            showSearch
            optionFilterProp="label"
            value={filterEquipment}
            onChange={(value) => setFilterEquipment(value)}
            options={equipmentOptions}
          />
          <Select
            placeholder="计划状态"
            allowClear
            style={{ width: 140 }}
            value={filterEnabled === undefined ? undefined : String(filterEnabled)}
            onChange={(value) =>
              setFilterEnabled(value === undefined ? undefined : value === "true")
            }
          >
            <Option value="true">已启用</Option>
            <Option value="false">已停用</Option>
          </Select>
          <Button onClick={loadData}>刷新</Button>
        </Space>

        <Table
          columns={columns}
          dataSource={plans}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1100 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条计划`,
          }}
        />
      </Card>

      <PlanForm
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        onSuccess={() => {
          setFormOpen(false);
          setEditingPlan(null);
          loadData();
        }}
        plan={editingPlan}
        equipments={equipments}
      />
    </div>
  );
}
