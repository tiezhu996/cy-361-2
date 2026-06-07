CREATE TABLE IF NOT EXISTS operation_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  module_name VARCHAR(120) NOT NULL,
  owner_name VARCHAR(80) NOT NULL,
  status VARCHAR(40) NOT NULL,
  metric VARCHAR(40) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO operation_records (module_name, owner_name, status, metric)
VALUES ('设备档案与分类管理', '运营组', 'ready', '100%');

CREATE TABLE IF NOT EXISTS equipments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  model VARCHAR(80) NOT NULL,
  equipment_no VARCHAR(40) NOT NULL UNIQUE,
  category VARCHAR(40) NOT NULL,
  location VARCHAR(120) NOT NULL,
  purchase_date DATE NULL,
  description TEXT NULL,
  image_url VARCHAR(255) NULL,
  status ENUM('available', 'maintenance', 'disabled') NOT NULL DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_status (status)
);

CREATE TABLE IF NOT EXISTS maintenance_plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  equipment_id INT NOT NULL,
  cycle_type ENUM('weekly', 'monthly', 'quarterly', 'yearly') NOT NULL,
  cycle_day INT NULL,
  start_date DATE NOT NULL,
  duration_hours INT NOT NULL DEFAULT 4,
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  last_maintenance_date DATE NULL,
  next_maintenance_date DATE NULL,
  created_by VARCHAR(80) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE CASCADE,
  INDEX idx_equipment_id (equipment_id),
  INDEX idx_next_date (next_maintenance_date)
);

CREATE TABLE IF NOT EXISTS maintenance_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  equipment_id INT NOT NULL,
  plan_id INT NULL,
  maintenance_type ENUM('scheduled', 'unscheduled') NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NULL,
  content TEXT NOT NULL,
  replaced_parts TEXT NULL,
  maintainer VARCHAR(80) NOT NULL,
  status ENUM('in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'in_progress',
  remark TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE CASCADE,
  FOREIGN KEY (plan_id) REFERENCES maintenance_plans(id) ON DELETE SET NULL,
  INDEX idx_equipment_id (equipment_id),
  INDEX idx_plan_id (plan_id),
  INDEX idx_status (status)
);

INSERT INTO equipments (name, model, equipment_no, category, location, purchase_date, description, status)
VALUES
  ('紫外可见分光光度计', 'UV-2600', 'EQ-OPT-001', '光学仪器', 'A栋301室', '2023-05-15', '用于物质定性定量分析，波长范围190-900nm', 'available'),
  ('傅里叶变换红外光谱仪', 'Nicolet iS50', 'EQ-OPT-002', '光学仪器', 'A栋302室', '2022-11-20', '用于有机化合物结构鉴定', 'available'),
  ('荧光分光光度计', 'F-7100', 'EQ-OPT-003', '光学仪器', 'A栋303室', '2023-02-10', '用于荧光光谱分析', 'available'),
  ('数字示波器', 'DSO-X 3024T', 'EQ-ELEC-001', '电子仪器', 'B栋201室', '2023-08-01', '200MHz带宽，4通道数字示波器', 'available'),
  '万用表', 'Keysight 34465A', 'EQ-ELEC-002', '电子仪器', 'B栋202室', '2022-06-15', '6位半数字万用表', 'available'),
  ('直流稳压电源', 'E36312A', 'EQ-ELEC-003', '电子仪器', 'B栋203室', '2023-04-20', '三路输出直流电源', 'available'),
  ('高效液相色谱仪', 'Agilent 1260', 'EQ-BIO-001', '生化设备', 'C栋101室', '2022-09-10', '用于化合物分离纯化', 'available'),
  ('气相色谱仪', 'Thermo Trace 1310', 'EQ-BIO-002', '生化设备', 'C栋102室', '2023-01-25', '用于挥发性成分分析', 'available'),
  '细胞培养箱', 'Thermo 371', 'EQ-BIO-003', '生化设备', 'C栋201室', '2022-12-05', '用于细胞培养，CO2浓度控制', 'maintenance'),
  ('PCR仪', 'Bio-Rad T100', 'EQ-BIO-004', '生化设备', 'C栋202室', '2023-07-12', '梯度PCR扩增仪', 'available');

INSERT INTO maintenance_plans (equipment_id, cycle_type, cycle_day, start_date, duration_hours, is_enabled, last_maintenance_date, next_maintenance_date, created_by)
VALUES
  (1, 'monthly', 15, '2024-01-15', 4, 1, '2025-05-15', '2025-06-15', '管理员'),
  (2, 'quarterly', 1, '2024-01-01', 8, 1, '2025-04-01', '2025-07-01', '管理员'),
  (3, 'monthly', 20, '2024-02-20', 3, 1, '2025-05-20', '2025-06-20', '管理员'),
  (4, 'weekly', 1, '2024-01-01', 2, 1, '2025-06-02', '2025-06-09', '管理员'),
  (5, 'monthly', 10, '2024-03-10', 4, 1, '2025-05-10', '2025-06-10', '管理员'),
  (6, 'quarterly', 15, '2024-04-15', 6, 1, '2025-04-15', '2025-07-15', '管理员'),
  (7, 'monthly', 5, '2024-01-05', 5, 1, '2025-05-05', '2025-06-05', '管理员'),
  (8, 'yearly', 1, '2024-01-01', 16, 1, '2025-01-10', '2026-01-10', '管理员'),
  (9, 'monthly', 1, '2024-01-01', 4, 1, '2025-05-01', '2025-06-01', '管理员'),
  (10, 'monthly', 25, '2024-07-25', 3, 1, '2025-05-25', '2025-06-25', '管理员');

INSERT INTO maintenance_records (equipment_id, plan_id, maintenance_type, start_time, end_time, content, replaced_parts, maintainer, status, remark)
VALUES
  (1, 1, 'scheduled', '2025-05-15 09:00:00', '2025-05-15 12:30:00', '波长校准、光源检查、比色皿清洗', '光源灯泡1个', '张工', 'completed', '设备运行正常'),
  (4, 4, 'scheduled', '2025-06-02 14:00:00', '2025-06-02 15:45:00', '探头清洁、带宽校准、自检', NULL, '李工', 'completed', '校准精度达标'),
  (9, 9, 'scheduled', '2025-06-01 09:00:00', NULL, 'HEPA滤网更换、温度传感器校准、CO2浓度校验', 'HEPA滤网1套、温度传感器1个', '王工', 'in_progress', '预计今天下午完成');

