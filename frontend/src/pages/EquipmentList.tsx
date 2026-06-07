import { useState, useEffect } from "react";
import {
  Table,
  Button,
  Tag,
  Input,
  Select,
  Space,
  Card,
  Row,
  Col,
  Statistic,
  Modal,
  Form,
  DatePicker,
  message,
  Popconfirm,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ToolOutlined,
  HistoryOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  fetchEquipments,
  fetchEquipmentCategories,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from "../api/client";
import type { Equipment, EquipmentStatus, CreateEquipmentDto } from "../types";
import {
  EQUIPMENT_STATUS_LABELS,
  EQUIPMENT_STATUS_COLORS,
} from "../types";
import dayjs from "dayjs";

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface EquipmentFormProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  equipment?: Equipment | null;
  categories: string[];
}

function EquipmentForm({ open, onCancel, onSuccess, equipment, categories }: EquipmentFormProps) {
  const [form] = Form.useForm<any>();

  useEffect(() => {
    if (equipment) {
      form.setFieldsValue({
        ...equipment,
        purchaseDate: equipment.purchaseDate ? dayjs(equipment.purchaseDate) : undefined,
      });
    } else {
      form.resetFields();
    }
  }, [equipment, form]);

  const handleSubmit = async (values: any) => {
    try {
      const dto: CreateEquipmentDto = {
        ...values,
        purchaseDate: values.purchaseDate ? dayjs(values.purchaseDate).format("YYYY-MM-DD") : undefined,
      };
      if (equipment) {
        await updateEquipment(equipment.id, dto);
        message.success("设备更新成功");
      } else {
        await createEquipment(dto);
        message.success("设备创建成功");
      }
      onSuccess();
    } catch (error) {
      message.error(equipment ? "设备更新失败" : "设备创建失败");
    }
  };

  return (
    <Modal
      title={equipment ? "编辑设备" : "新增设备"}
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{ status: "available" }}
      >
        <Form.Item
          name="name"
          label="设备名称"
          rules={[{ required: true, message: "请输入设备名称" }]}
        >
          <Input placeholder="请输入设备名称" />
        </Form.Item>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="model"
              label="型号"
              rules={[{ required: true, message: "请输入型号" }]}
            >
              <Input placeholder="请输入型号" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="equipmentNo"
              label="设备编号"
              rules={[{ required: true, message: "请输入设备编号" }]}
            >
              <Input placeholder="请输入设备编号" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="category"
              label="设备分类"
              rules={[{ required: true, message: "请选择设备分类" }]}
            >
              <Select placeholder="请选择设备分类">
                {categories.map((cat) => (
                  <Option key={cat} value={cat}>
                    {cat}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="status"
              label="设备状态"
              rules={[{ required: true, message: "请选择设备状态" }]}
            >
              <Select placeholder="请选择设备状态">
                <Option value="available">可用</Option>
                <Option value="maintenance">维护中</Option>
                <Option value="disabled">停用</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Form.Item
          name="location"
          label="存放位置"
          rules={[{ required: true, message: "请输入存放位置" }]}
        >
          <Input placeholder="请输入存放位置" />
        </Form.Item>
        <Form.Item name="purchaseDate" label="购置日期">
          <DatePicker style={{ width: "100%" }} placeholder="请选择购置日期" />
        </Form.Item>
        <Form.Item name="description" label="设备描述">
          <Input.TextArea rows={3} placeholder="请输入设备描述" />
        </Form.Item>
        <Form.Item name="imageUrl" label="设备图片URL">
          <Input placeholder="请输入设备图片URL" />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">
              {equipment ? "更新" : "创建"}
            </Button>
            <Button onClick={onCancel}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default function EquipmentList() {
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [filterCategory, setFilterCategory] = useState<string | undefined>();
  const [filterStatus, setFilterStatus] = useState<EquipmentStatus | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [data, cats] = await Promise.all([
        fetchEquipments(filterCategory, filterStatus, keyword),
        fetchEquipmentCategories(),
      ]);
      setEquipments(data);
      setCategories(cats);
    } catch (error) {
      message.error("加载设备列表失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterCategory, filterStatus]);

  const handleSearch = (value: string) => {
    setKeyword(value);
    loadData();
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteEquipment(id);
      message.success("删除成功");
      loadData();
    } catch (error) {
      message.error("删除失败");
    }
  };

  const handleCreate = () => {
    setEditingEquipment(null);
    setFormOpen(true);
  };

  const handleEdit = (equipment: Equipment) => {
    setEditingEquipment(equipment);
    setFormOpen(true);
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    setEditingEquipment(null);
    loadData();
  };

  const stats = {
    total: equipments.length,
    available: equipments.filter((e) => e.status === "available").length,
    maintenance: equipments.filter((e) => e.status === "maintenance").length,
    disabled: equipments.filter((e) => e.status === "disabled").length,
  };

  const columns: ColumnsType<Equipment> = [
    {
      title: "设备编号",
      dataIndex: "equipmentNo",
      key: "equipmentNo",
      width: 120,
      render: (text) => <code>{text}</code>,
    },
    {
      title: "设备名称",
      dataIndex: "name",
      key: "name",
      width: 180,
      render: (text, record) => (
        <div>
          <div>{text}</div>
          <div style={{ color: "#999", fontSize: 12 }}>{record.model}</div>
        </div>
      ),
    },
    {
      title: "设备分类",
      dataIndex: "category",
      key: "category",
      width: 100,
      render: (text) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: "存放位置",
      dataIndex: "location",
      key: "location",
      width: 120,
    },
    {
      title: "购置日期",
      dataIndex: "purchaseDate",
      key: "purchaseDate",
      width: 110,
      render: (text) => (text ? dayjs(text).format("YYYY-MM-DD") : "-"),
    },
    {
      title: "设备状态",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status: EquipmentStatus) => (
        <Tag color={EQUIPMENT_STATUS_COLORS[status]} icon={status === "maintenance" ? <ToolOutlined /> : undefined}>
          {EQUIPMENT_STATUS_LABELS[status]}
        </Tag>
      ),
    },
    {
      title: "维护计划",
      dataIndex: "maintenancePlans",
      key: "maintenancePlans",
      width: 120,
      render: (plans) =>
        plans && plans.length > 0 ? (
          <div>
            <Tag color="purple">
              <HistoryOutlined /> {plans.length} 个计划
            </Tag>
            {plans[0].nextMaintenanceDate && (
              <div style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
                下次: {dayjs(plans[0].nextMaintenanceDate).format("MM-DD")}
              </div>
            )}
          </div>
        ) : (
          <Tag color="default">暂无计划</Tag>
        ),
    },
    {
      title: "操作",
      key: "actions",
      width: 160,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该设备?"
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

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={6}>
            <Statistic title="设备总数" value={stats.total} />
          </Col>
          <Col span={6}>
            <Statistic
              title="可用设备"
              value={stats.available}
              valueStyle={{ color: "#3f8600" }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="维护中"
              value={stats.maintenance}
              valueStyle={{ color: "#cf1322" }}
              prefix={<ToolOutlined />}
            />
          </Col>
          <Col span={6}>
            <Statistic title="已停用" value={stats.disabled} />
          </Col>
        </Row>
      </Card>

      <Card
        title="设备档案列表"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增设备
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Search
            placeholder="搜索设备名称/编号/型号"
            allowClear
            enterButton={<SearchOutlined />}
            size="middle"
            style={{ width: 280 }}
            onSearch={handleSearch}
          />
          <Select
            placeholder="设备分类"
            allowClear
            style={{ width: 140 }}
            value={filterCategory}
            onChange={(value) => setFilterCategory(value)}
          >
            {categories.map((cat) => (
              <Option key={cat} value={cat}>
                {cat}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="设备状态"
            allowClear
            style={{ width: 140 }}
            value={filterStatus}
            onChange={(value) => setFilterStatus(value)}
          >
            <Option value="available">可用</Option>
            <Option value="maintenance">维护中</Option>
            <Option value="disabled">停用</Option>
          </Select>
          <Button onClick={loadData}>刷新</Button>
        </Space>

        <Table
          columns={columns}
          dataSource={equipments}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1000 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <EquipmentForm
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        onSuccess={handleFormSuccess}
        equipment={editingEquipment}
        categories={categories}
      />
    </div>
  );
}
