USE miniclinic;
SET NAMES utf8mb4;

-- Tài khoản demo: admin / admin123
INSERT INTO users (username, password_hash, full_name) VALUES
('admin', '$2y$10$n3ZySpAzti2CvAuyj2z/ZueXS5fp9qvbct9dxJ1BdVunEmqxMrcdi', 'Quản trị viên');

INSERT INTO specialties (id, name, description) VALUES
(1, 'Nội tổng quát', 'Khám và tư vấn bệnh lý nội khoa'),
(2, 'Nhi khoa', 'Khám bệnh cho trẻ em'),
(3, 'Da liễu', 'Các bệnh về da, tóc, móng'),
(4, 'Tai Mũi Họng', 'Khám tai, mũi, họng');

INSERT INTO doctors (id, specialty_id, full_name, phone, description) VALUES
(1, 1, 'BS. Nguyễn Văn An', '0900000001', '10 năm kinh nghiệm nội khoa'),
(2, 2, 'BS. Trần Thị Bình', '0900000002', 'Chuyên khám nhi'),
(3, 3, 'BS. Lê Minh Châu', '0900000003', 'Chuyên điều trị da liễu'),
(4, 4, 'BS. Phạm Quốc Dũng', '0900000004', 'Chuyên khoa tai mũi họng');

INSERT INTO appointments (code, doctor_id, patient_name, patient_phone, appt_date, appt_time, note, status) VALUES
('DEMO0001', 1, 'Bệnh nhân Mẫu 1', '0911111111', CURDATE(), '08:00', 'Đau đầu', 'approved'),
('DEMO0002', 1, 'Bệnh nhân Mẫu 2', '0922222222', CURDATE(), '08:30', NULL, 'pending'),
('DEMO0003', 2, 'Bệnh nhân Mẫu 3', '0933333333', CURDATE() + INTERVAL 1 DAY, '09:00', 'Bé bị sốt', 'pending'),
('DEMO0004', 3, 'Bệnh nhân Mẫu 4', '0944444444', CURDATE() + INTERVAL 2 DAY, '14:00', NULL, 'cancelled'),
('DEMO0005', 4, 'Bệnh nhân Mẫu 5', '0955555555', CURDATE() + INTERVAL 3 DAY, '15:30', NULL, 'approved');
