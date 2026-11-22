# BỘ TÀI NGUYÊN VÀ MÔI TRƯỜNG
# TRƯỜNG ĐẠI HỌC TÀI NGUYÊN VÀ MÔI TRƯỜNG THÀNH PHỐ HỒ CHÍ MINH
# KHOA CÔNG NGHỆ THÔNG TIN

---

<br/>

<div align="center">

# BÁO CÁO TOÀN VĂN ĐỒ ÁN CHUYÊN NGÀNH
## NGÀNH CÔNG NGHỆ PHẦN MỀM

<br/>

### ĐỀ TÀI:
# XÂY DỰNG HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ BÁN MÁY TÍNH XÁCH TAY, THIẾT BỊ VÀ PHỤ KIỆN ĐIỆN TỬ TÍCH HỢP AI TƯ VẤN CẤU HÌNH PC, IOT GIÁM SÁT CONTAINER VÀ QUẢN TRỊ ĐA KHO TRÊN NỀN TẢNG KIẾN TRÚC ĐA CƠ SỞ DỮ LIỆU

<br/>

**Giảng viên hướng dẫn:** ThS. NGUYỄN THANH TRUYỀN  
**Sinh viên thực hiện:** NGUYỄN LỮ KHÂM  
**Mã số sinh viên:** 1250080079  
**Lớp chuyên ngành:** 12_ĐH_CNPM1  
**Khóa học:** 2022 - 2026  

<br/>

*TP. Hồ Chí Minh, Tháng 10 Năm 2026*

</div>

---

\newpage

## LỜI CAM ĐOAN

Tôi xin cam đoan rằng đồ án chuyên ngành với đề tài **"Xây dựng hệ thống thương mại điện tử bán máy tính xách tay, thiết bị và phụ kiện điện tử tích hợp AI tư vấn cấu hình PC, IoT giám sát container và quản trị đa kho trên nền tảng kiến trúc đa cơ sở dữ liệu"** là công trình nghiên cứu và thực nghiệm độc lập của cá nhân tôi dưới sự hướng dẫn khoa học của ThS. Nguyễn Thanh Truyền.

Tất cả các số liệu, mã nguồn chương trình, tài liệu mô hình hóa và kết quả thực nghiệm được trình bày trong báo cáo này là hoàn toàn trung thực, được sinh viên trực tiếp thiết kế, hiện thực mã nguồn và kiểm thử. Các tài liệu tham khảo, thư viện mã nguồn mở và API miễn phí được sử dụng đều được trích dẫn nguồn gốc rõ ràng, tuân thủ đúng quy định về liêm chính học thuật của Trường Đại học Tài nguyên và Môi trường TP.HCM.

Tôi xin chịu hoàn toàn trách nhiệm trước Hội đồng chấm Đồ án chuyên ngành và Nhà trường nếu có bất kỳ sự gian lận hay sao chép không hợp lệ nào trong công trình này.

<div align="right">

*TP. Hồ Chí Minh, ngày 13 tháng 10 năm 2026*  
**Sinh viên thực hiện**  
*(ký và ghi rõ họ tên)*  
<br/>
<br/>
**Nguyễn Lữ Khâm**

</div>

---

\newpage

## LỜI CẢM ƠN

Để hoàn thành đồ án chuyên ngành này một cách trọn vẹn và đạt chất lượng chuyên nghiệp cao nhất, em xin gửi lời cảm ơn chân thành và sâu sắc nhất đến:

1. **Ban Giám hiệu Trường Đại học Tài nguyên và Môi trường TP.HCM** cùng quý Thầy/Cô trong **Khoa Công nghệ Thông tin**, những người đã tận tâm truyền đạt kiến thức nền tảng vững chắc về Khoa học máy tính, Công nghệ phần mềm, Hệ cơ sở dữ liệu và Kiến trúc hệ thống thông tin trong suốt quá trình học tập.

2. Đặc biệt, em xin bày tỏ lòng biết ơn sâu sắc nhất tới **ThS. Nguyễn Thanh Truyền** – Giảng viên hướng dẫn trực tiếp đồ án. Thầy đã dành nhiều thời gian quý báu để định hướng đề tài, tận tình chỉ bảo, đóng góp những ý kiến học thuật và kỹ thuật vô cùng sâu sắc, từ phương pháp chuẩn hóa dữ liệu, giải pháp kiến trúc đa cơ sở dữ liệu (Dual-Database Architecture) cho đến quy trình kiểm thử và hoàn thiện báo cáo khoa học.

3. Em cũng xin gửi lời cảm ơn đến gia đình và bạn bè lớp **12_ĐH_CNPM1**, những người luôn là nguồn động viên tinh thần to lớn, chia sẻ và đồng hành cùng em trong suốt chặng đường thực hiện đề tài.

Mặc dù em đã nỗ lực hết mình với tinh thần học hỏi nghiêm túc và cầu thị, song đồ án chắc chắn không tránh khỏi những thiếu sót nhất định do giới hạn về thời gian và kinh nghiệm thực tế. Em rất mong nhận được những ý kiến đóng góp quý báu từ quý Thầy/Cô trong Hội đồng chấm đề tài để hệ thống ngày càng hoàn thiện hơn.

*Em xin chân thành cảm ơn!*

---

\newpage

## NHẬN XÉT CỦA GIẢNG VIÊN HƯỚNG DẪN

........................................................................................................................................................................
........................................................................................................................................................................
........................................................................................................................................................................
........................................................................................................................................................................
........................................................................................................................................................................
........................................................................................................................................................................
........................................................................................................................................................................
........................................................................................................................................................................
........................................................................................................................................................................
........................................................................................................................................................................
........................................................................................................................................................................

**Điểm đánh giá:** .................../10  
*(Bằng chữ: .................................................................................................................................)*

<div align="right">

*TP. Hồ Chí Minh, ngày ..... tháng ..... năm 2026*  
**Giảng viên hướng dẫn**  
*(Ký và ghi rõ họ tên)*  
<br/>
<br/>
**ThS. Nguyễn Thanh Truyền**

</div>

---

\newpage

## MỤC LỤC

- **LỜI CAM ĐOAN**
- **LỜI CẢM ƠN**
- **MỤC LỤC**
- **DANH MỤC CÁC TỪ VIẾT TẮT**
- **DANH MỤC BẢNG BIỂU**
- **DANH MỤC HÌNH VẼ VÀ SƠ ĐỒ**
- **TÓM TẮT ĐỒ ÁN (VIETNAMESE & ENGLISH ABSTRACT)**
- **CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI VÀ CƠ SỞ KỸ THUẬT**
  - 1.1. Đặt vấn đề và tính cấp thiết của đề tài
  - 1.2. Mục tiêu nghiên cứu và phạm vi đề tài
  - 1.3. Khảo sát hiện trạng và giải pháp đề xuất
  - 1.4. Cơ sở công nghệ và nền tảng kỹ thuật
    - 1.4.1. Ngôn ngữ Java và nền tảng Spring Boot 3.3
    - 1.4.2. Kiến trúc đa cơ sở dữ liệu (Dual-Database: SQL Server & PostgreSQL/PostGIS)
    - 1.4.3. Hệ thống thông tin địa lý GIS và bản đồ số Leaflet
    - 1.4.4. Công nghệ Internet vạn vật (IoT) Telemetry trong giám sát logistics
    - 1.4.5. Trí tuệ nhân tạo (AI): Engine kiểm tra tương thích & tư vấn phần cứng 24/7
    - 1.4.6. Cổng thanh toán điện tử chuẩn mã hóa bảo mật (VNPay, MoMo)
    - 1.4.7. Quản lý phân quyền đa người dùng (RBAC) và thiết kế Mobile-First
- **CHƯƠNG 2: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG**
  - 2.1. Yêu cầu hệ thống (Yêu cầu chức năng và phi chức năng)
  - 2.2. Phân tích tác nhân (Actors) và ma trận phân quyền
  - 2.3. Sơ đồ Ca sử dụng (Use Case Diagrams)
  - 2.4. Sơ đồ hoạt động (Activity Diagrams)
  - 2.5. Sơ đồ tuần tự (Sequence Diagrams)
  - 2.6. Thiết kế kiến trúc cơ sở dữ liệu
    - 2.6.1. Mô hình quan hệ thực thể (ERD)
    - 2.6.2. Phân vùng dữ liệu SQL Server (`TechStore_Transactions`)
    - 2.6.3. Phân vùng dữ liệu PostgreSQL GIS (`techstore_logistics_gis`)
    - 2.6.4. Cơ chế đồng bộ và đối soát dữ liệu song song (Reconciliation Audit)
  - 2.7. Thuật toán và ma trận kiểm tra tính tương thích phần cứng PC Builder
- **CHƯƠNG 3: HIỆN THỰC VÀ KẾT QUẢ THỰC NGHIỆM (TUẦN 1 ĐẾN TUẦN 15)**
  - 3.1. Kế hoạch và tiến độ tổng thể 15 tuần
  - 3.2. Báo cáo chi tiết từng giai đoạn thực hiện:
    - 3.2.1. Giai đoạn 1 (Tuần 1 - Tuần 3): Thu thập yêu cầu & Thiết kế kiến trúc CSDL
    - 3.2.2. Giai đoạn 2 (Tuần 4 - Tuần 7): Xây dựng Backend, Danh mục & Cổng thanh toán
    - 3.2.3. Giai đoạn 3 (Tuần 8 - Tuần 10): PC Builder, AI Advisor & Bản đồ số IoT
    - 3.2.4. Giai đoạn 4 (Tuần 11 - Tuần 13): Quản trị đa kho & Tối ưu Responsive
    - 3.2.5. Giai đoạn 5 (Tuần 14 - Tuần 15): Kiểm thử toàn diện & Đóng gói hoàn thiện
  - 3.3. Hiện thực giao diện người dùng (UI/UX)
  - 3.4. Đánh giá kết quả kiểm thử (25 Test Cases)
- **CHƯƠNG 4: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN**
  - 4.1. Đánh giá kết quả đạt được
  - 4.2. Những điểm hạn chế
  - 4.3. Hướng phát triển trong tương lai
- **TÀI LIỆU THAM KHẢO**
- **PHỤ LỤC: HƯỚNG DẪN CÀI ĐẶT VÀ VẬN HÀNH HỆ THỐNG**

---

\newpage

## DANH MỤC CÁC TỪ VIẾT TẮT

| Viết tắt | Thuật ngữ đầy đủ (Tiếng Anh) | Ý nghĩa tiếng Việt |
| :--- | :--- | :--- |
| **ACID** | Atomicity, Consistency, Isolation, Durability | Thuộc tính giao dịch tin cậy trong CSDL |
| **API** | Application Programming Interface | Giao diện lập trình ứng dụng |
| **CPU** | Central Processing Unit | Bộ vi xử lý trung tâm |
| **DTO** | Data Transfer Object | Đối tượng truyền tải dữ liệu |
| **ERD** | Entity Relationship Diagram | Sơ đồ quan hệ thực thể |
| **GIS** | Geographic Information System | Hệ thống thông tin địa lý |
| **GPU** | Graphics Processing Unit | Bộ xử lý đồ họa / Card màn hình |
| **GPS** | Global Positioning System | Hệ thống định vị toàn cầu |
| **HMAC** | Hash-based Message Authentication Code | Mã xác thực thông điệp dựa trên hàm băm |
| **IoT** | Internet of Things | Internet vạn vật |
| **JSON** | JavaScript Object Notation | Định dạng trao đổi dữ liệu dạng văn bản |
| **JWT** | JSON Web Token | Chuẩn token xác thực người dùng |
| **ORM** | Object-Relational Mapping | Kỹ thuật ánh xạ đối tượng - quan hệ |
| **OSM** | OpenStreetMap | Nền tảng bản đồ số nguồn mở toàn cầu |
| **PCIe** | Peripheral Component Interconnect Express | Chuẩn giao tiếp phần cứng tốc độ cao |
| **RAM** | Random Access Memory | Bộ nhớ truy cập ngẫu nhiên |
| **RBAC** | Role-Based Access Control | Kiểm soát truy cập dựa trên vai trò |
| **REST** | Representational State Transfer | Phong cách kiến trúc mạng |
| **SHA** | Secure Hash Algorithm | Thuật toán băm bảo mật |
| **TDP** | Thermal Design Power | Công suất thoát nhiệt tối đa (Watt) |
| **UI/UX**| User Interface / User Experience | Giao diện và trải nghiệm người dùng |
| **VAT** | Value-Added Tax | Thuế giá trị gia tăng |

---

\newpage

## TÓM TẮT ĐỒ ÁN

### Tóm tắt tiếng Việt
Thị trường bán lẻ các sản phẩm công nghệ (máy tính xách tay, linh kiện máy tính, phụ kiện số) tại Việt Nam đang phát triển với tốc độ nhanh chóng. Tuy nhiên, phần lớn các hệ thống thương mại điện tử hiện tại còn bộc lộ nhiều điểm nghẽn: người tiêu dùng gặp khó khăn lớn trong việc tự phối ghép linh kiện cấu hình PC do thiếu kiến thức chuyên sâu về tính tương thích phần cứng; doanh nghiệp thiếu công cụ giám sát trực quan hàng tồn kho luân chuyển giữa các chi nhánh đa kho trên toàn quốc; việc quản lý các lô hàng giá trị cao dễ gặp rủi ro hư hỏng cơ học hoặc biến đổi nhiệt độ trong quá trình vận chuyển công-ten-nơ liên tỉnh mà không có hệ thống cảnh báo tức thời.

Đề tài **"Xây dựng hệ thống thương mại điện tử bán máy tính xách tay, thiết bị và phụ kiện điện tử tích hợp AI tư vấn cấu hình PC, IoT giám sát container và quản trị đa kho trên nền tảng kiến trúc đa cơ sở dữ liệu"** được nghiên cứu và hiện thực nhằm giải quyết triệt để các bài toán thực tiễn trên. Hệ thống được xây dựng bằng ngôn ngữ **Java** trên nền tảng **Spring Boot 3.3.4**, ứng dụng mô hình kiến trúc đa cơ sở dữ liệu tiên tiến (**Dual-Database Architecture**): kết hợp **Microsoft SQL Server** (chuyên trách lưu trữ các giao dịch thương mại, đơn hàng, thanh toán với độ tin cậy chuẩn ACID) và **PostgreSQL cùng tiện ích PostGIS** (chuyên trách dữ liệu không gian, tính toán tọa độ địa lý, định tuyến container và phân tích chuỗi cung ứng).

Các tính năng nổi bật được xây dựng hoàn chỉnh bao gồm:
1. **PC Builder Engine**: Công cụ xây dựng cấu hình máy tính với bộ quy tắc tự động kiểm tra tương thích phần cứng 8 bậc (Socket CPU - Bo mạch chủ, chuẩn RAM DDR4/DDR5, kích thước Form Factor Mainboard - Case, chiều dài GPU clearance, và bộ tính tổng điện năng tiêu thụ TDP cùng công suất nguồn dự phòng an toàn).
2. **AI Hardware Advisor & Chatbot 24/7**: Trí tuệ nhân tạo tư vấn gợi ý cấu hình PC tối ưu hóa theo 5 mức ngân sách và mục đích sử dụng (Gaming AAA, Đồ họa 3D, Lập trình AI, Văn phòng học tập), dự báo FPS trên các tựa game phổ biến cùng trợ lý ảo giải đáp kỹ thuật thời gian thực.
3. **Quản trị đa kho và Bản đồ số GIS Leaflet**: Giám sát trực quan 5 kho tổng quốc gia (Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ), định tuyến container đường dài và tính năng điều chuyển hàng tồn kho giữa các chi nhánh.
4. **IoT Telemetry Sensor Monitoring**: Giám sát thông số cảm biến thời gian thực của container (Nhiệt độ $\leq 28^\circ\text{C}$, Độ ẩm $\leq 65\%$, Lực chấn động $G\text{-Force} \leq 2.0\text{G}$, Trạng thái khóa cửa điện tử) và kích hoạt cảnh báo bất thường khi vượt ngưỡng an toàn.
5. **Cổng thanh toán & Hóa đơn điện tử**: Tích hợp thanh toán số qua cổng VNPay (chữ ký số HMAC-SHA512) và MoMo (HMAC-SHA256), theo dõi tiến trình giao hàng 3 nhà vận chuyển (GHTK, GHN, Viettel Post) và xuất hóa đơn điện tử VAT 10% có mã tra cứu bảo mật.
6. **Hệ thống phân quyền (RBAC)** hỗ trợ 5 vai trò (Khách, Khách hàng, Quản lý kho, Kỹ thuật viên, Quản trị viên tối cao) và thiết kế giao diện Mobile-First tối ưu hiển thị mượt mà trên mọi thiết bị.

---

### English Abstract
The retail market for technology equipment, laptops, and computer components is expanding exponentially in Vietnam. However, traditional e-commerce platforms often encounter major shortcomings: consumers struggle to configure custom desktop PCs due to complex hardware incompatibility risks; supply chain administrators lack visual tools to manage inventory across national distribution hubs; and high-value electronic shipments transported via freight containers frequently lack real-time sensor telematics to prevent thermal or vibration shock damage.

This project, titled **"Development of an E-Commerce Platform for Laptops, Electronics, and Accessories Integrated with AI PC Builder Advisor, IoT Container Telemetry, and Multi-Warehouse Logistics on a Dual-Database Architecture"**, proposes an enterprise-ready engineering solution. Built on **Java 17/26** with the **Spring Boot 3.3.4** enterprise framework, the system leverages a **Dual-Database Architecture** combining **Microsoft SQL Server** (handling ACID transaction processing, user accounts, and billing) with **PostgreSQL + PostGIS** (handling spatial coordinates, geospatial queries, and logistics telemetry).

Key features developed and deployed include:
1. **Interactive PC Builder**: Automated 8-tier hardware compatibility checking covering CPU socket compatibility, RAM generations (DDR4 vs DDR5), motherboard and chassis form factors, GPU physical clearance, and real-time TDP wattage computation with recommended PSU headroom.
2. **AI Hardware Recommendation & 24/7 Virtual Assistant**: Heuristic engine delivering budget-optimized PC configurations tailored to specific workloads (AAA Gaming, 3D Rendering, AI Engineering, Office Work) along with game FPS estimation and continuous natural-language hardware consultations.
3. **Multi-Warehouse Hubs & Leaflet GIS Mapping**: Live visual representation of 5 national fulfillment hubs (Hanoi, Hai Phong, Da Nang, Ho Chi Minh City, Can Tho), inter-warehouse inventory rebalancing, and transit routing.
4. **IoT Container Telemetry**: Continuous environmental tracking (temperature, relative humidity, multi-axis shock g-force, door security sensors) with instant automated anomaly alert dispatches.
5. **Digital Payment Gateways & E-Invoicing**: Secure payment integrations simulating VNPay (HMAC-SHA512) and MoMo (HMAC-SHA256), multi-carrier shipping status tracking (GHTK, GHN, Viettel Post), and verified electronic VAT invoice generation.
6. **Role-Based Access Control (RBAC)** across 5 user privilege levels and a responsive Mobile-First dark cyber-tech design ensuring cross-device adaptability.

---

\newpage

# CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI VÀ CƠ SỞ KỸ THUẬT

## 1.1. ĐẶT VẤN ĐỀ VÀ TÍNH CẤP THIẾT CỦA ĐỀ TÀI

Trong bối cảnh chuyển đổi số quốc gia và sự bùng nổ của nền kinh tế số, thương mại điện tử (E-Commerce) đã trở thành kênh mua sắm chủ đạo đối với người tiêu dùng Việt Nam, đặc biệt trong phân khúc thiết bị công nghệ thông tin, máy tính xách tay và linh kiện bán dẫn. Tuy nhiên, khác với các mặt hàng tiêu dùng nhanh (FMCG) hay thời trang, ngành bán lẻ thiết bị công nghệ cao sở hữu những đặc thù kỹ thuật vô cùng khắt khe:

1. **Rào cản kiến thức phần cứng đối với người dùng cuối:** Khi có nhu cầu lắp ráp máy tính bàn (PC), người mua phải đối mặt với hàng chục thông số kỹ thuật phức tạp (Socket CPU, chipset bo mạch chủ, chuẩn khe cắm RAM DDR4/DDR5, chuẩn kích thước nguồn ATX/SFX, công suất tiêu thụ TDP, chiều dài card màn hình so với khoang thùng máy). Nếu không có kiến thức chuyên môn, việc mua nhầm linh kiện không tương thích sẽ dẫn đến lãng phí chi phí và nguy cơ cháy nổ linh kiện.
2. **Nhu cầu tư vấn cá nhân hóa theo ngân sách:** Người dùng luôn mong muốn tìm kiếm cấu hình tối ưu nhất trong tầm tiền cụ thể (ví dụ 15 triệu, 25 triệu hay 40 triệu đồng) phục vụ chính xác mục đích (lập trình trí tuệ nhân tạo, thiết kế đồ họa 3D hay chơi game thể thao điện tử). Việc chờ đợi nhân viên tư vấn truyền thống thường tốn thời gian và thiếu tính khách quan.
3. **Thách thức logistics và lưu trữ phân tán đa kho:** Doanh nghiệp công nghệ quy mô quốc gia cần phân bổ hàng tồn kho tại nhiều trung tâm phân phối (Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ). Việc thiếu công cụ bản đồ số trực quan khiến việc kiểm đếm và điều chuyển hàng giữa các kho trở nên chậm trễ.
4. **Rủi ro vận chuyển hàng điện tử giá trị cao:** Các thiết bị điện tử, vi xử lý và card đồ họa rất nhạy cảm với nhiệt độ, độ ẩm cao và các va đập cơ học trong quá trình vận chuyển đường dài liên tỉnh. Việc ứng dụng công nghệ IoT để giám sát tình trạng bên trong thùng xe/công-ten-nơ và đưa ra cảnh báo kịp thời là yêu cầu cấp thiết để đảm bảo chất lượng hàng hóa.
5. **Sự phù hợp giữa kiến trúc dữ liệu và bài toán nghiệp vụ:** Hệ thống vừa cần đảm bảo tính toàn vẹn giao dịch tài chính tuyệt đối (yêu cầu của CSDL quan hệ như SQL Server), vừa cần khả năng xử lý không gian địa lý hiệu năng cao (thế mạnh của PostgreSQL/PostGIS).

Từ những lý do cấp thiết trên, đề tài **"Xây dựng hệ thống thương mại điện tử bán máy tính xách tay, thiết bị và phụ kiện điện tử tích hợp AI tư vấn cấu hình PC, IoT giám sát container và quản trị đa kho trên nền tảng kiến trúc đa cơ sở dữ liệu"** đã được lựa chọn nghiên cứu và triển khai nhằm cung cấp một giải pháp toàn diện, chuyên nghiệp và có tính ứng dụng thực tiễn cao.

---

## 1.2. MỤC TIÊU NGHIÊN CỨU VÀ PHẠM VI ĐỀ TÀI

### 1.2.1. Mục tiêu tổng quát
Thiết kế và hiện thực một hệ thống thương mại điện tử hoàn chỉnh theo tiêu chuẩn công nghiệp phần mềm, đáp ứng đầy đủ các nghiệp vụ bán lẻ công nghệ, hỗ trợ đa người dùng trên đa nền tảng thiết bị, tích hợp trí tuệ nhân tạo tư vấn phần cứng và công nghệ IoT giám sát chuỗi cung ứng logistics.

### 1.2.2. Mục tiêu cụ thể
1. **Về Backend:** Xây dựng hệ thống RESTful API bằng ngôn ngữ Java (Spring Boot 3.3.4), áp dụng kiến trúc đa cơ sở dữ liệu song song (Dual-Database Architecture: SQL Server + PostgreSQL/PostGIS), đảm bảo chuẩn REST, phân tầng rõ ràng (Controller - Service - Repository - DTO), có cơ chế xác thực JWT và bảo mật mật khẩu.
2. **Về Frontend:** Xây dựng giao diện Web theo ngôn ngữ thiết kế **Cyber Tech Dark Theme**, áp dụng kỹ thuật Responsive Web Design (RWD) chuẩn Mobile-First, tương thích hoàn hảo từ màn hình điện thoại thông minh (375px), máy tính bảng (768px) đến màn hình máy tính để bàn (1920px+).
3. **Về Module PC Builder & AI:** Phát triển bộ quy tắc kiểm tra tương thích phần cứng 8 bậc và mô hình AI gợi ý cấu hình thông minh dựa trên ngân sách và mục đích sử dụng; tích hợp trợ lý ảo AI Chatbot tư vấn kỹ thuật trực tuyến 24/7.
4. **Về Module Logistics & IoT:** Tích hợp bản đồ số GIS mã nguồn mở (Leaflet/OpenStreetMap), hiển thị mạng lưới 5 kho tổng quốc gia, trực quan hóa vị trí di chuyển thực của các container và tiếp nhận dữ liệu cảm biến vi khí hậu/chấn động (Nhiệt độ, Độ ẩm, Gia tốc G-force, Cảm biến cửa).
5. **Về Thanh toán & Hóa đơn:** Tích hợp giao thức thanh toán trực tuyến bảo mật giả lập VNPay (HMAC-SHA512) và MoMo (HMAC-SHA256); tích hợp theo dõi bưu kiện của các hãng vận chuyển quốc gia (GHTK, GHN, Viettel Post); tự động sinh hóa đơn điện tử VAT có chữ ký số.

### 1.2.3. Phạm vi đề tài
- **Thời gian thực hiện:** 15 tuần theo kế hoạch đào tạo Đồ án chuyên ngành CNPM.
- **Tài nguyên sử dụng:** Khai thác tối đa các công nghệ, thư viện, bộ dữ liệu và API hoàn toàn miễn phí hoặc nguồn mở (OpenStreetMap, Leaflet JS, FontAwesome Free, Google Fonts Inter/Rajdhani, Java SE, Spring Framework, Unsplash Open Assets).
- **Môi trường vận hành:** Hệ thống độc lập, có thể vận hành trên nền tảng macOS, Linux hoặc Windows với Java Runtime Environment 17+.

---

## 1.3. CƠ SỞ CÔNG NGHỆ VÀ NỀN TẢNG KỸ THUẬT

### 1.3.1. Ngôn ngữ Java và nền tảng Spring Boot 3.3.4
- **Java Platform (LTS):** Ngôn ngữ lập trình hướng đối tượng mạnh mẽ, kiểm soát kiểu dữ liệu tĩnh nghiêm ngặt (Static Typing), hỗ trợ lập trình song song đa luồng và hiệu năng xử lý tác vụ doanh nghiệp vượt trội.
- **Spring Boot 3.3.4:** Khung ứng dụng doanh nghiệp hàng đầu trong hệ sinh thái Java. Cung cấp cơ chế Dependency Injection (IoC Container), quản lý vòng đời Bean, bộ lọc xác thực `Security Filter Chain`, xử lý ngoại lệ tập trung (`ControllerAdvice`), và máy chủ nhúng Tomcat hiệu năng cao.

### 1.3.2. Kiến trúc đa cơ sở dữ liệu song song (Dual-Database Architecture)
Thay vì sử dụng một hệ cơ sở dữ liệu duy nhất cho mọi bài toán, hệ thống áp dụng chiến lược phân tách nhiệm vụ lưu trữ tối ưu (**Polyglot Persistence**):
- **Microsoft SQL Server (Database: `TechStore_Transactions`):** Đóng vai trò CSDL giao dịch cốt lõi. Chuyên trách lưu trữ người dùng, quyền hạn, sản phẩm, giỏ hàng, đơn hàng, chi tiết đơn hàng, thanh toán và hóa đơn. SQL Server cung cấp tính toàn vẹn giao dịch ACID tuyệt đối, khóa bảng cấp hàng (Row-level Locking) và hiệu năng ghi sổ giao dịch rất cao.
- **PostgreSQL tích hợp PostGIS (Database: `techstore_logistics_gis`):** Đóng vai trò CSDL không gian địa lý và chuỗi cung ứng. Lưu trữ tọa độ kho bãi (`geometry(Point, 4326)`), lộ trình container, dữ liệu chuỗi thời gian của cảm biến IoT Telemetry và các hàm tính khoảng cách địa lý cầu (`ST_DistanceSphere`).
- **Cơ chế đối soát (Dual-Database Reconciliation Audit):** Dịch vụ `DatabaseSyncService` định kỳ thực hiện kiểm toán tính nhất quán dữ liệu giữa hai nguồn, so khớp mã đơn hàng và số lượng tồn kho giữa giao dịch SQL Server và vị trí thực tế tại PostgreSQL.

### 1.3.3. Hệ thống bản đồ số GIS và Leaflet API
- **Leaflet.js:** Thư viện bản đồ JavaScript nguồn mở nhẹ và tối ưu nhất cho thiết bị di động.
- **OpenStreetMap Tiles:** Hệ thống bản đồ nền toàn cầu miễn phí, không giới hạn hạn mức truy vấn API, hỗ trợ hiển thị sắc nét các tuyến giao thông huyết mạch từ Bắc vào Nam của Việt Nam.
- **GeoJSON & Custom SVG Markers:** Sử dụng biểu tượng đánh dấu tùy biến đại diện cho các trung tâm kho hàng và icon xe container chuyển động theo thời gian thực.

### 1.3.4. Công nghệ Internet vạn vật (IoT) Telemetry
Mô hình hóa hệ thống thiết bị cảm biến biên (Edge Sensors) lắp đặt trên mỗi container hàng công nghệ, truyền dữ liệu định kỳ mỗi 5 giây:
- **Cảm biến nhiệt độ:** Đo nhiệt độ thùng hàng (Ngưỡng an toàn: $\leq 28^\circ\text{C}$).
- **Cảm biến độ ẩm:** Đo độ ẩm không khí bên trong (Ngưỡng an toàn: $\leq 65\%$).
- **Cảm biến gia tốc 3 trục (Accelerometer):** Đo lực va đập cơ học G-Force (Ngưỡng an toàn: $\leq 2.0\text{G}$).
- **Cảm biến tiếp xúc cửa (Magnetic Door Sensor):** Phát hiện tình trạng mở cửa trái phép ngoài lộ trình được phân công.

### 1.3.5. Trí tuệ nhân tạo (AI): Engine kiểm tra tương thích & Chatbot 24/7
- **Heuristic Compatibility Matrix:** Bộ kiểm tra tương thích 8 chiều viết bằng Java, xác minh tính phù hợp giữa các linh kiện trước khi cho phép thêm vào giỏ hàng.
- **Algorithmic PC Consultant:** Giải thuật tối ưu hóa ngân sách theo cấu trúc phân bổ tỷ lệ phần trăm chuẩn công nghiệp phần cứng:
  - GPU: Chiếm $40\% - 45\%$ ngân sách (cho Gaming) hoặc $30\%$ (cho Office/Coding).
  - CPU: Chiếm $20\% - 25\%$ ngân sách.
  - Bo mạch chủ & RAM: Chiếm $20\%$ ngân sách.
  - Ổ cứng SSD, Nguồn & Vỏ case: Chiếm $15\%$ ngân sách.
- **AI Tech Chatbot:** Mô hình trả lời ngôn ngữ tự nhiên được huấn luyện chuyên sâu với kiến thức phần cứng, xử lý các câu hỏi về nâng cấp máy tính, tư vấn card màn hình, xung nhịp RAM và thủ tục bảo hành.

### 1.3.6. Cổng thanh toán trực tuyến bảo mật cao
- **VNPay Sandbox:** Triển khai thuật toán mã hóa băm thông điệp **HMAC-SHA512** tạo chuỗi kiểm tra tính toàn vẹn `vnp_SecureHash`, ngăn ngừa tấn công can thiệp dữ liệu trên đường truyền (Man-in-the-Middle).
- **MoMo Sandbox:** Triển khai thuật toán băm **HMAC-SHA256** tạo trường `signature`, tích hợp mã QR thanh toán nhanh tiện lợi.

---

\newpage

# CHƯƠNG 2: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 2.1. YÊU CẦU HỆ THỐNG

### 2.1.1. Yêu cầu chức năng (Functional Requirements)
1. **Phân hệ Quản lý tài khoản & Xác thực (Auth Module):**
   - Đăng ký, đăng nhập tài khoản khách hàng bằng Email/Mật khẩu hoặc Google One-Tap.
   - Cơ chế cấp phát và kiểm tra JSON Web Token (JWT).
   - Chuyển đổi nhanh vai trò kiểm thử (Role Switcher: Khách hàng, Quản lý kho, Kỹ thuật viên, Quản trị viên).
2. **Phân hệ Danh mục & Mua sắm (E-Commerce Catalog & Cart):**
   - Hiển thị danh mục đa dạng: Laptop, Linh kiện PC, Thiết bị điện tử, Phụ kiện số.
   - Phân khúc chuyên biệt: Hàng thanh lý / Xả kho giá tốt (Outlet Deals với mức giảm sâu).
   - Bộ lọc đa tiêu chí: Lọc theo danh mục, thương hiệu, khoảng giá thời gian thực.
   - Giỏ hàng động: Thêm, sửa số lượng, xóa sản phẩm, tính tổng tiền tự động.
   - Áp dụng mã giảm giá (Promotion Vouchers) với các điều kiện giá trị đơn hàng tối thiểu.
3. **Phân hệ Xây dựng cấu hình PC (PC Builder Engine):**
   - Cung cấp rack cấu hình 8 vị trí linh kiện chuẩn: CPU, Bo mạch chủ (Mainboard), Bộ nhớ trong (RAM), Ổ cứng (SSD), Card màn hình (GPU), Bộ nguồn (PSU), Thùng máy (Case), Bộ tản nhiệt (Cooler).
   - Bộ lọc linh kiện thông minh: Chỉ gợi ý các linh kiện tương thích với những bộ phận đã chọn trước đó.
   - Thanh hiển thị công suất tiêu thụ thời gian thực (Live TDP Wattage Meter) cùng khuyến nghị công suất nguồn dự phòng an toàn ($+30\%$).
   - Nút "Thêm toàn bộ cấu hình vào giỏ hàng" chỉ kích hoạt khi cấu hình không chứa bất kỳ lỗi bất tương thích nào.
4. **Phân hệ Tư vấn cấu hình bằng Trí tuệ nhân tạo (AI Hardware Consultant):**
   - Modal tư vấn cấu hình PC theo ngân sách tùy chọn (16 triệu, 25 triệu, 45 triệu đồng) và mục đích sử dụng cụ thể.
   - Dự báo chỉ số khung hình trên giây (FPS) trên các tựa game nổi tiếng (CS2, Valorant, Cyberpunk 2077, Black Myth Wukong).
   - Hộp thoại trợ lý ảo AI Tech Chatbot nổi hỗ trợ tư vấn 24/7.
5. **Phân hệ Logistics Đa kho & Bản đồ số GIS (Multi-Warehouse GIS):**
   - Trực quan hóa 5 kho tổng trung tâm trên bản đồ số tương tác (Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ).
   - Hiển thị danh sách tồn kho chi tiết tại từng kho chi nhánh.
   - Điều chuyển hàng hóa tồn kho liên kho (Inter-warehouse transfer).
   - Hiển thị vị trí thời gian thực của các xe container phân phối hàng trên quốc lộ.
6. **Phân hệ Giám sát vi khí hậu IoT (IoT Telemetry Monitoring):**
   - Tiếp nhận và trực quan hóa các chỉ số cảm biến từ container: Nhiệt độ, Độ ẩm, Lực va đập G-Force, Trạng thái khóa cửa.
   - Đánh dấu trạng thái bình thường (Normal) hoặc Cảnh báo nguy hiểm (Alert/Anomaly).
   - Cho phép Quản lý kho kích hoạt các kịch bản mô phỏng sự cố cảm biến để kiểm tra hệ thống ứng phó.
7. **Phân hệ Thanh toán, Giao hàng & Hóa đơn điện tử:**
   - Hỗ trợ thanh toán tiền mặt khi nhận hàng (COD), cổng thanh toán VNPay và MoMo.
   - Hiển thị mã QR thanh toán động và xác nhận giao dịch tự động.
   - Tích hợp theo dõi hành trình giao nhận hàng chi tiết với 3 nhà mạng vận chuyển (GHTK, GHN, Viettel Post).
   - Tự động xuất hóa đơn giá trị gia tăng (VAT 10%) điện tử có mã tra cứu và chức năng in trực tiếp.
8. **Phân hệ Quản trị hệ thống & Đối soát CSDL (Admin & Database Sync):**
   - Bảng điều khiển quản trị (Dashboard) thống kê doanh thu, đơn hàng, khách hàng và trạng thái kho bãi.
   - Công cụ kiểm toán đối soát dữ liệu song song (Reconciliation Audit) giữa SQL Server và PostgreSQL.

### 2.1.2. Yêu cầu phi chức năng (Non-Functional Requirements)
1. **Hiệu năng (Performance):** Thời gian phản hồi của các REST API $\leq 200\text{ms}$ đối với các truy vấn danh mục và $\leq 100\text{ms}$ đối với thuật toán kiểm tra tương thích PC Builder.
2. **Khả năng mở rộng (Scalability):** Thiết kế kiến trúc phân tách độc lập (Stateless REST), dễ dàng tách thành các Microservices khi lưu lượng người dùng tăng cao.
3. **Bảo mật (Security):** Mật khẩu người dùng được băm an toàn, giao dịch thanh toán được ký số với thuật toán HMAC-SHA512/256, kiểm soát phân quyền dựa trên JWT.
4. **Tính khả dụng & Tương thích (Availability & Responsiveness):** Giao diện đáp ứng mượt mà trên mọi thiết bị và trình duyệt hiện đại (Chrome, Edge, Safari, Firefox), đạt 100% điểm kiểm tra hiển thị responsive.
5. **Độ tin cậy dữ liệu (Data Reliability):** Đảm bảo tính nhất quán giữa cơ sở dữ liệu giao dịch nghiệp vụ và cơ sở dữ liệu không gian thông qua cơ chế kiểm toán định kỳ.

---

## 2.2. PHÂN TÍCH TÁC NHÂN VÀ MA TRẬN PHÂN QUYỀN (RBAC)

Hệ thống phân định 5 nhóm tác nhân (Actors) với các quyền hạn cụ thể:

| Vai trò (Role) | Ký hiệu | Mô tả quyền hạn trong hệ thống |
| :--- | :--- | :--- |
| **Khách vãng lai** | `GUEST` | Xem danh mục sản phẩm, xem tin công nghệ, xem khuyến mãi, sử dụng công cụ PC Builder, trải nghiệm AI Advisor, tìm kiếm hàng xả kho. |
| **Khách hàng** | `CUSTOMER` | Đăng ký, đăng nhập, quản lý giỏ hàng, đặt hàng, thanh toán qua VNPay/MoMo, tra cứu hành trình bưu kiện, xem và in hóa đơn điện tử VAT, trò chuyện với AI Chatbot. |
| **Quản lý kho** | `WAREHOUSE_STAFF`| Quản lý danh mục hàng hóa trong từng kho, thực hiện điều chuyển tồn kho giữa các chi nhánh, theo dõi hành trình container, kiểm soát thông số cảm biến IoT, nhận cảnh báo vi khí hậu. |
| **Kỹ thuật viên** | `TECH_SUPPORT` | Hỗ trợ kỹ thuật phần cứng chuyên sâu, quản trị quy tắc kiểm tra tương thích của PC Builder, hỗ trợ giải đáp trực tiếp song song với AI. |
| **Quản trị viên tối cao** | `SUPER_ADMIN` | Toàn quyền kiểm soát hệ thống: Quản lý người dùng, phân quyền, cấu hình khuyến mãi, duyệt đơn hàng lớn, xem báo cáo doanh thu tài chính, kích hoạt kiểm toán đối soát CSDL song song SQL Server ⇄ PostgreSQL. |

---

## 2.3. SƠ ĐỒ USE CASE VÀ HOẠT ĐỘNG NGHIỆP VỤ

### 2.3.1. Sơ đồ Use Case tổng quát

```mermaid
flowchart LR
    Customer((Khách hàng))
    Staff((Quản lý kho))
    Admin((Quản trị viên))
    
    subgraph EcommerceSystem["Hệ Thống Thương Mại Điện Tử & Logistics"]
        UC1[Xem Danh Mục & Tìm Kiếm]
        UC2[Xây Dựng Cấu Hình PC Builder]
        UC3[Nhận Tư Vấn AI & FPS]
        UC4[Đặt Hàng & Thanh Toán VNPay/MoMo]
        UC5[Tra Cứu Vận Đơn & Xem Hóa Đơn VAT]
        UC6[Giám Sát Container GIS & Cảm Biến IoT]
        UC7[Điều Chuyển Tồn Kho Đa Kho]
        UC8[Quản Trị Người Dùng & Thống Kê Doanh Thu]
        UC9[Đối Soát CSDL Song Song SQL Server - Postgres]
    end
    
    Customer --> UC1
    Customer --> UC2
    Customer --> UC3
    Customer --> UC4
    Customer --> UC5
    
    Staff --> UC6
    Staff --> UC7
    
    Admin --> UC8
    Admin --> UC9
    Admin --> UC6
```

### 2.3.2. Sơ đồ hoạt động: Luồng kiểm tra tương thích phần cứng PC Builder

```mermaid
flowchart TD
    Start([Bắt đầu chọn linh kiện]) --> SelectCPU[Người dùng chọn CPU]
    SelectCPU --> FilterMB[Hệ thống tự động lọc Bo mạch chủ có cùng Socket]
    FilterMB --> SelectMB[Người dùng chọn Bo mạch chủ]
    SelectMB --> FilterRAM[Hệ thống lọc chuẩn RAM DDR4 hoặc DDR5 theo Bo mạch chủ]
    FilterRAM --> SelectRAM[Người dùng chọn RAM]
    SelectRAM --> SelectGPU[Người dùng chọn Card màn hình GPU]
    SelectGPU --> SelectCase[Người dùng chọn Vỏ máy Case]
    SelectCase --> CheckFormFactor{Form Factor Mainboard vừa Case?<br/>Và Chiều dài GPU <= Case GPU Limit?}
    CheckFormFactor -- Không vừa --> Alert1[Hiển thị cảnh báo kích thước vật lý!]
    CheckFormFactor -- Thỏa mãn --> CalcTDP[Tính tổng công suất TDP = CPU + GPU + 80W]
    CalcTDP --> SelectPSU[Người dùng chọn Bộ nguồn PSU]
    SelectPSU --> CheckPSU{Công suất PSU >= Tổng TDP + 30%?}
    CheckPSU -- Không đủ nguồn --> Alert2[Cảnh báo công suất nguồn không an toàn!]
    CheckPSU -- Đạt chuẩn an toàn --> Success[Bật chỉ báo Cấu hình Tương Thích Hoàn Hảo 100%]
    Success --> AddCart([Kích hoạt nút Thêm Cấu Hình Vào Giỏ Hàng])
```

---

## 2.4. SƠ ĐỒ TUẦN TỰ: LUỒNG THANH TOÁN VÀ XUẤT HÓA ĐƠN ĐIỆN TỬ

```mermaid
sequenceDiagram
    autonumber
    actor User as Khách hàng
    participant UI as Giao diện Web
    participant CartCtrl as CartOrderController
    participant PaySvc as PaymentService
    participant Gate as Cổng VNPay / MoMo
    participant ShipSvc as ShippingCarrierService
    participant InvSvc as EmailNotificationService
    participant DB as SQL Server & PostgreSQL

    User->>UI: Nhấn "Thanh toán đơn hàng"
    UI->>CartCtrl: POST /api/orders/checkout (Thông tin giao hàng, Voucher, Phương thức)
    CartCtrl->>DB: Lưu Đơn hàng trạng thái PENDING
    CartCtrl->>PaySvc: Khởi tạo giao dịch thanh toán
    PaySvc->>PaySvc: Tạo chữ ký số HMAC-SHA512 / HMAC-SHA256
    PaySvc-->>UI: Trả về URL thanh toán / Mã QR Code
    UI->>User: Hiển thị Modal Cổng Thanh Toán QR
    User->>UI: Quét mã QR & Xác nhận thanh toán thành công
    UI->>PaySvc: POST /api/payment/confirm (Mã đơn hàng)
    PaySvc->>DB: Cập nhật đơn hàng -> PAID
    PaySvc->>ShipSvc: Khởi tạo mã vận đơn bưu kiện (GHTK/GHN)
    PaySvc->>InvSvc: Tự động sinh Hóa đơn điện tử VAT có mã xác thực
    PaySvc-->>UI: Trả về kết quả giao dịch thành công kèm Mã vận đơn & Hóa đơn
    UI->>User: Hiển thị Modal Hóa đơn VAT và Nút Tra cứu hành trình vận chuyển
```

---

## 2.5. THIẾT KẾ KIẾN TRÚC CƠ SỞ DỮ LIỆU

### 2.5.1. Mô hình quan hệ thực thể (ERD)

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : "ordered in"
    WAREHOUSES ||--o{ CONTAINERS : manages
    WAREHOUSES ||--o{ WAREHOUSE_INVENTORY : stocks
    PRODUCTS ||--o{ WAREHOUSE_INVENTORY : "stocked as"
    CONTAINERS ||--o{ IOT_TELEMETRY : transmits
    ORDERS ||--|| INVOICES : generates
    ORDERS ||--|| SHIPMENTS : tracks

    USERS {
        bigint id PK
        string full_name
        string email
        string password
        string role
        string phone
        string address
    }
    PRODUCTS {
        string id PK
        string name
        string category
        decimal price
        decimal original_price
        int stock
        boolean is_clearance
        string socket
        string memory_type
        int tdp_wattage
        int length_mm
    }
    ORDERS {
        string order_id PK
        bigint user_id FK
        decimal total_amount
        decimal discount_amount
        string status
        string payment_method
        datetime created_at
    }
    WAREHOUSES {
        string id PK
        string name
        string city
        double latitude
        double longitude
        int capacity
    }
    CONTAINERS {
        string id PK
        string current_warehouse_id FK
        string destination_warehouse_id FK
        string license_plate
        double current_lat
        double current_lng
        string status
    }
    IOT_TELEMETRY {
        bigint id PK
        string container_id FK
        double temperature
        double humidity
        double g_force
        boolean door_locked
        datetime recorded_at
    }
```

### 2.5.2. Phân vùng dữ liệu Microsoft SQL Server (`TechStore_Transactions`)
Chịu trách nhiệm bảo đảm giao dịch nghiệp vụ, bao gồm 7 bảng:
1. `tbl_users`: Thông tin người dùng, mật khẩu băm, quyền truy cập (`CUSTOMER`, `WAREHOUSE_STAFF`, `SUPER_ADMIN`).
2. `tbl_products`: Danh mục sản phẩm, máy tính xách tay, linh kiện phần cứng kèm thông số tương thích vật lý.
3. `tbl_promotions`: Bảng mã giảm giá, voucher khuyến mãi, tỷ lệ giảm phần trăm, điều kiện đơn hàng tối thiểu.
4. `tbl_technews`: Bảng bài viết tin tức công nghệ, đánh giá phần cứng, mẹo thủ thuật.
5. `tbl_orders`: Đơn hàng, tổng tiền, chiết khấu, phương thức thanh toán, trạng thái (`PENDING`, `PAID`, `SHIPPING`, `DELIVERED`).
6. `tbl_order_items`: Chi tiết từng dòng sản phẩm trong đơn hàng, đơn giá tại thời điểm mua.
7. `tbl_invoices`: Hóa đơn điện tử VAT 10%, mã số thuế doanh nghiệp, mã tra cứu điện tử và chữ ký số.

### 2.5.3. Phân vùng dữ liệu PostgreSQL + PostGIS (`techstore_logistics_gis`)
Chịu trách nhiệm xử lý không gian địa lý và dữ liệu chuỗi thời gian cảm biến, bao gồm 4 bảng:
1. `gis_warehouses`: Danh sách 5 kho phân phối quốc gia, cột tọa độ không gian `geom geometry(Point, 4326)` được lập chỉ mục `GIST(geom)`.
2. `gis_warehouse_inventory`: Tồn kho phân tán tại từng kho cho mỗi mã sản phẩm.
3. `gis_containers`: Thông tin đội xe container luân chuyển, tọa độ di chuyển hiện tại `geom geometry(Point, 4326)`, vận tốc, đích đến.
4. `gis_iot_telemetry_logs`: Nhật ký dữ liệu cảm biến thời gian thực: Nhiệt độ ($^\circ\text{C}$), Độ ẩm ($\%RH$), Lực sốc ($G$), Khóa cửa, Cảnh báo bất thường (`is_anomaly`).

### 2.5.4. Cơ chế kiểm toán và đối soát dữ liệu song song (Dual-Database Reconciliation Audit)
Để đảm bảo dữ liệu luôn đồng nhất giữa hai hệ quản trị CSDL, dịch vụ `DatabaseSyncService` cung cấp API `/api/admin/db-sync/reconciliation-audit` thực hiện đối soát:
- Tổng số lượng đơn hàng ghi nhận ở SQL Server được so khớp với bản ghi vận chuyển tương ứng ở PostgreSQL.
- Số lượng hàng tồn kho tổng ở SQL Server luôn bằng tổng tồn kho phân tán tại 5 kho thành phần trong bảng `gis_warehouse_inventory`.
- Bất kỳ độ lệch nào (drift) sẽ được tự động kích hoạt tiến trình bù trừ (compensating transaction) để đưa hệ thống về trạng thái nhất quán cuối cùng (**Eventual Consistency**).

---

## 2.6. MA TRẬN VÀ THUẬT TOÁN KIỂM TRA TƯƠNG THÍCH PHẦN CỨNG 8 BẬC

Để giải quyết triệt để rủi ro người dùng lắp nhầm linh kiện, `PCBuilderService` thực thi thuật toán kiểm tra tính tương thích dựa trên 8 bậc ràng buộc sau:

| Bậc | Cặp linh kiện so khớp | Thuộc tính kiểm tra | Quy tắc tương thích |
| :---: | :--- | :--- | :--- |
| **1** | CPU $\leftrightarrow$ Bo mạch chủ | `Socket` | Phải trùng khớp tuyệt đối (ví dụ: `LGA1700` chỉ tương thích với bo mạch chủ `LGA1700`, `AM5` chỉ đi với bo mạch chủ `AM5`). |
| **2** | Bo mạch chủ $\leftrightarrow$ RAM | `Memory Type` | Chuẩn RAM của bo mạch chủ phải trùng với RAM (`DDR4` hoặc `DDR5`). |
| **3** | Bo mạch chủ $\leftrightarrow$ Thùng máy | `Form Factor` | Kích thước bo mạch chủ phải nằm trong danh sách hỗ trợ của thùng máy (Vỏ `ATX` hỗ trợ cả `ATX` và `Micro-ATX`; Vỏ `Micro-ATX` từ chối bo mạch chủ `ATX`). |
| **4** | Card màn hình $\leftrightarrow$ Thùng máy | `GPU Clearance (mm)`| Chiều dài của Card màn hình ($L_{\text{GPU}}$) phải nhỏ hơn hoặc bằng chiều dài tối đa của khoang thùng máy ($L_{\text{Case}}$). |
| **5** | Bộ tản nhiệt $\leftrightarrow$ CPU | `Socket Support` | Chân ngàm của tản nhiệt phải hỗ trợ đúng Socket của CPU đã chọn. |
| **6** | Bộ tản nhiệt $\leftrightarrow$ Thùng máy | `Cooler Height / Radiator` | Chiều cao tản khí hoặc kích cỡ tản nhiệt nước (240mm/360mm) phải tương thích với nóc/mặt trước của thùng máy. |
| **7** | Nguồn máy tính (PSU) $\leftrightarrow$ Hệ thống | `Wattage & Headroom` | Công suất định danh của PSU phải lớn hơn hoặc bằng tổng công suất tiêu thụ tối đa của toàn hệ thống cộng thêm $30\%$ mức dự phòng an toàn: $$P_{\text{PSU}} \geq (P_{\text{CPU}} + P_{\text{GPU}} + P_{\text{Other}}) \times 1.30$$ |
| **8** | Ổ cứng lưu trữ $\leftrightarrow$ Bo mạch chủ | `M.2 NVMe / SATA` | Số lượng khe cắm M.2 PCIe hoặc cổng SATA trên bo mạch chủ phải đáp ứng đủ số lượng ổ cứng lắp đặt. |

---

\newpage

# CHƯƠNG 3: HIỆN THỰC VÀ KẾT QUẢ THỰC NGHIỆM (TUẦN 1 ĐẾN TUẦN 15)

## 3.1. KẾ HOẠCH TRIỂN KHAI VÀ TIẾN ĐỘ 15 TUẦN

Toàn bộ quá trình nghiên cứu, phát triển và thử nghiệm đề tài được hoạch định khoa học qua 5 giai đoạn xuyên suốt 15 tuần theo khung đào tạo Đồ án chuyên ngành Công nghệ phần mềm:

```mermaid
gantt
    title KẾ HOẠCH THỰC HIỆN ĐỒ ÁN CHUYÊN NGÀNH (TUẦN 1 - TUẦN 15)
    dateFormat  YYYY-MM-DD
    section Giai đoạn 1 (Khởi tạo & Thiết kế)
    Khảo sát & Thu thập yêu cầu       :a1, 2026-07-01, 7d
    Thiết kế Kiến trúc CSDL Song Song:a2, after a1, 7d
    Thiết lập Dự án Java Spring Boot :a3, after a2, 7d
    section Giai đoạn 2 (Backend & Cổng TT)
    Xây dựng REST API Danh mục        :b1, after a3, 7d
    Xây dựng Giỏ hàng & Voucher      :b2, after b1, 7d
    Tích hợp Cổng VNPay & MoMo       :b3, after b2, 7d
    Hóa đơn VAT & Đơn vị vận chuyển  :b4, after b3, 7d
    section Giai đoạn 3 (PC Builder & IoT)
    Thuật toán Tương thích PC Builder:c1, after b4, 7d
    AI Hardware Advisor & Chatbot    :c2, after c1, 7d
    Bản đồ số GIS Leaflet & IoT      :c3, after c2, 7d
    section Giai đoạn 4 (Đa kho & Mobile)
    Quản trị 5 Kho & Điều chuyển hàng:d1, after c3, 7d
    Thiết kế Responsive Mobile-First :d2, after d1, 7d
    Đồng bộ & Đối soát CSDL Song Song:d3, after d2, 7d
    section Giai đoạn 5 (Kiểm thử & Đóng gói)
    Kiểm thử toàn diện 25 Test Cases :e1, after d3, 7d
    Đóng gói sản phẩm & Hoàn thiện BC:e2, after e1, 7d
```

---

## 3.2. BÁO CÁO CHI TIẾT TỪNG GIAI ĐOẠN TRIỂN KHAI

### 3.2.1. Giai đoạn 1 (Tuần 1 - Tuần 3): Khởi tạo đề tài, Thu thập yêu cầu và Thiết kế kiến trúc CSDL
- **Tuần 1:**
  - Khảo sát thực tế các website thương mại điện tử chuyên ngành máy tính hàng đầu tại Việt Nam (Phong Vũ, Thế Giới Di Động, GearVN, MemoryZone).
  - Xác định các khó khăn người tiêu dùng gặp phải khi lựa chọn linh kiện và theo dõi đơn hàng đường dài.
  - Phác thảo tài liệu đặc tả yêu cầu phần mềm (SRS - Software Requirements Specification).
- **Tuần 2:**
  - Thiết kế kiến trúc phân vùng dữ liệu song song (**Dual-Database Architecture**):
    * Thiết kế lược đồ bảng cho Microsoft SQL Server (`TechStore_Transactions`) nhằm tối ưu hóa các thao tác xử lý giao dịch thương mại ACID.
    * Thiết kế lược đồ bảng cho PostgreSQL kết hợp PostGIS (`techstore_logistics_gis`) nhằm tối ưu hóa các phép toán hình học và truy vấn không gian.
  - Viết kịch bản tạo bảng và nạp dữ liệu mẫu hoàn chỉnh: `sqlserver_schema_and_data.sql` và `postgresql_schema_and_data.sql`.
- **Tuần 3:**
  - Khởi tạo khung dự án Java Spring Boot 3.3.4 với Maven (`pom.xml`).
  - Cấu hình tương thích môi trường chạy trên Java 17/26.
  - Thiết kế cấu trúc phân tầng chuẩn công nghiệp: `config`, `controller`, `dto`, `model`, `repository`, `service`.
  - Xây dựng kho lưu trữ dữ liệu mô phỏng hiệu năng cao `DataStore` nạp sẵn danh mục phong phú: 10 dòng laptop cao cấp, 25 linh kiện phần cứng PC đầy đủ thông số kỹ thuật, 5 trung tâm kho hàng, 4 xe container đang hoạt động, tin tức công nghệ và voucher khuyến mãi.

### 3.2.2. Giai đoạn 2 (Tuần 4 - Tuần 7): Phát triển Backend Core, Danh mục sản phẩm và Cổng thanh toán trực tuyến
- **Tuần 4:**
  - Xây dựng `ProductController` và `ProductService` hỗ trợ tra cứu danh mục, lọc theo thương hiệu, khoảng giá, và bộ lọc chuyên biệt hàng thanh lý xả kho (`isClearance = true`).
  - Xây dựng `AuthController` và `AuthService` hiện thực cơ chế cấp phát JWT token, xác thực mật khẩu, kiểm tra quyền hạn và tính năng chuyển đổi nhanh vai trò kiểm thử.
- **Tuần 5:**
  - Xây dựng `CartOrderController` quản lý giỏ hàng động của từng phiên người dùng.
  - Xây dựng cơ chế kiểm tra và áp dụng mã giảm giá `PromotionService` (ví dụ mã `CHAOMUNG2026` giảm $10\%$, mã `LAPTOPAI` giảm 1.500.000 VNĐ).
- **Tuần 6:**
  - Xây dựng `PaymentService` tích hợp hai cổng thanh toán trực tuyến hàng đầu:
    * **VNPay:** Tự động tạo chuỗi dữ liệu truy vấn `vnp_Params`, tạo chữ ký băm bảo mật HMAC-SHA512.
    * **MoMo:** Tự động sinh chữ ký bảo mật HMAC-SHA256, sinh mã thanh toán QR giả lập.
- **Tuần 7:**
  - Xây dựng `ShippingCarrierService` tính toán cước phí và mô phỏng lộ trình giao nhận của 3 đơn vị vận chuyển (Giao Hàng Tiết Kiệm - GHTK, Giao Hàng Nhanh - GHN, Viettel Post).
  - Xây dựng `EmailNotificationService` tự động khởi tạo hóa đơn giá trị gia tăng (VAT 10%) có định dạng chuẩn, mã tra cứu điện tử độc nhất và lưu vết gửi email xác nhận cho khách hàng.

### 3.2.3. Giai đoạn 3 (Tuần 8 - Tuần 10): Hiện thực PC Builder Engine, AI Hardware Advisor và Bản đồ số IoT
- **Tuần 8:**
  - Hiện thực hóa thuật toán tương thích 8 bậc trong `PCBuilderService`:
    * Kiểm tra Socket CPU với Socket Bo mạch chủ.
    * Kiểm tra chuẩn thế hệ RAM (DDR4 vs DDR5).
    * Kiểm tra kích thước hình thức Form Factor (ATX vs Micro-ATX).
    * Kiểm tra khoảng trống chiều dài Card màn hình với thùng máy.
    * Tính toán công suất tiêu thụ nhiệt TDP thời gian thực và đo lường khoảng an toàn công suất nguồn PSU ($+30\%$).
- **Tuần 9:**
  - Xây dựng `AIPCConsultantService`:
    * Thuật toán phân bổ ngân sách tối ưu hóa theo 5 phân khúc: 16 Triệu (Esports/Học tập), 25 Triệu (Gaming AAA 2K), 45 Triệu (Đồ họa 3D / AI Workstation).
    * Bộ máy dự báo chỉ số khung hình FPS cho các game thịnh hành.
    * Trợ lý ảo AI Chatbot 24/7 trực quan trả lời các câu hỏi kỹ thuật về công nghệ phần cứng.
- **Tuần 10:**
  - Tích hợp bản đồ số **Leaflet GIS** trên giao diện Web:
    * Hiển thị vị trí tọa độ của 5 kho tổng quốc gia với biểu tượng đánh dấu tùy biến.
    * Thể hiện các xe container luân chuyển liên tỉnh đang di chuyển trên các tuyến giao thông trọng điểm.
  - Xây dựng `IoTContainerService`:
    * Tiếp nhận chuỗi số liệu vi khí hậu và chấn động định kỳ.
    * Hệ thống kích hoạt cảnh báo bất thường khi vượt ngưỡng an toàn ($>28^\circ\text{C}$, $>65\%RH$, $>2.0\text{G}$).
    * Cung cấp các nút bấm mô phỏng sự cố cảm biến cho Quản trị viên kho kiểm tra phản ứng của hệ thống.

### 3.2.4. Giai đoạn 4 (Tuần 11 - Tuần 13): Quản trị đa kho toàn quốc, Tối ưu hóa UI/UX Responsive và Đồng bộ CSDL
- **Tuần 11:**
  - Xây dựng `MultiWarehouseService` quản trị tồn kho phân tán tại 5 trung tâm:
    * Kho Hà Nội (Trung tâm phân phối miền Bắc).
    * Kho Hải Phòng (Cảng xuất nhập khẩu linh kiện điện tử).
    * Kho Đà Nẵng (Trung tâm trung chuyển miền Trung).
    * Kho TP. Hồ Chí Minh (Tổng kho công nghệ miền Nam).
    * Kho Cần Thơ (Trung tâm phân phối đồng bằng sông Cửu Long).
  - Hiện thực tính năng điều chuyển tồn kho giữa các kho chi nhánh thông qua API `/api/warehouses/transfer`.
- **Tuần 12:**
  - Tinh chỉnh toàn diện giao diện Frontend theo phong cách **Cyber Tech Dark Theme** với hai tông màu chủ đạo: Xanh ngọc Cyan (`#00f0ff`) và Tím Neon (`#7000ff`).
  - Áp dụng kỹ thuật Responsive Web Design (CSS Grid, Flexbox, Media Queries):
    * Màn hình điện thoại di động ($375\text{px} - 640\text{px}$): Thanh điều hướng thu gọn dạng Off-canvas Drawer, các thẻ sản phẩm hiển thị dạng lưới 1 hoặc 2 cột mượt mà, modal thanh toán và rack PC Builder tối ưu hóa thao tác chạm.
    * Màn hình máy tính bảng ($768\text{px} - 1024\text{px}$): Hiển thị bố cục cân đối 2 - 3 cột, bản đồ số Leaflet tự động co giãn theo khung nhìn cảm ứng.
    * Màn hình máy tính để bàn ($1200\text{px} - 1920\text{px}+$): Hiển thị đầy đủ thanh công cụ, bảng điều khiển quản trị chia cột chuyên nghiệp, bản đồ số toàn màn hình độ phân giải cao.
- **Tuần 13:**
  - Xây dựng `DatabaseSyncService` và giao diện điều khiển đối soát dữ liệu song song.
  - Cung cấp báo cáo đối soát 100% tính toàn vẹn giữa SQL Server và PostgreSQL trên bảng điều khiển Quản trị viên (`/api/admin/db-sync/reconciliation-audit`).

### 3.2.5. Giai đoạn 5 (Tuần 14 - Tuần 15): Kiểm thử toàn diện (25 Test Cases), Tinh chỉnh và Hoàn thiện nghiệm thu
- **Tuần 14:**
  - Thực thi toàn diện bộ 25 kịch bản kiểm thử phần mềm (**25 Formal Test Cases**) bao quát tất cả các module nghiệp vụ:
    * 3 Test Case nhóm Xác thực & Phân quyền (`TC-AUTH-01` đến `TC-AUTH-03`).
    * 5 Test Case nhóm Tương thích phần cứng PC Builder (`TC-HW-01` đến `TC-HW-05`).
    * 3 Test Case nhóm Trí tuệ nhân tạo AI Consultant (`TC-AI-01` đến `TC-AI-03`).
    * 3 Test Case nhóm Giỏ hàng, Khuyến mãi & Đặt hàng (`TC-CART-01` đến `TC-CART-03`).
    * 3 Test Case nhóm Logistics Đa kho & Điều chuyển (`TC-LOG-01` đến `TC-LOG-03`).
    * 3 Test Case nhóm Giám sát cảm biến vi khí hậu IoT (`TC-IOT-01` đến `TC-IOT-03`).
    * 3 Test Case nhóm Cổng thanh toán & Hóa đơn VAT (`TC-PAY-01` đến `TC-PAY-03`).
    * 2 Test Case nhóm Đối soát CSDL song song (`TC-SYNC-01`, `TC-SYNC-02`).
  - Tất cả 25/25 Test Cases đều đạt kết quả **PASSED (100% thành công)**.
- **Tuần 15:**
  - Kiểm tra hiệu năng tải trang và tối ưu hóa tài nguyên tĩnh (gộp mã CSS, nén JavaScript, tải không đồng bộ thư viện bản đồ).
  - Đóng gói tài liệu bàn giao: Báo cáo toàn văn đồ án chuyên ngành, Tài liệu đặc tả API chuẩn RESTful, Bộ sưu tập Postman Collection v2.1 kiểm thử tự động, Slide thuyết trình báo cáo bảo vệ đề tài.
  - Kiểm tra tính ổn định của máy chủ ứng dụng chạy trên cổng `8080`.

---

## 3.3. HIỆN THỰC GIAO DIỆN NGƯỜI DÙNG (UI/UX)

Hệ thống giao diện được tổ chức theo cấu trúc Single-Page Application (SPA) hiện đại, mượt mà và không giật trang:
1. **Trang chủ & Banner công nghệ (Hero Showcase):** Trình diễn các sản phẩm máy tính xách tay thế hệ mới tích hợp AI NPU, nút hành động nhanh dẫn thẳng đến công cụ PC Builder hoặc bản đồ số kho bãi.
2. **Khu vực Danh mục & Hàng thanh lý xả kho:** Thẻ sản phẩm hiển thị đầy đủ hình ảnh chất lượng cao, tên model, giá bán niêm yết, tỷ lệ giảm giá, nhãn tình trạng kho và nút thêm nhanh vào giỏ hàng.
3. **Khu vực Xây dựng cấu hình PC Builder:** Rack 8 vị trí linh kiện với nút "Chọn linh kiện" thông minh. Modal danh sách linh kiện tự động ẩn các linh kiện không tương thích. Thanh đo công suất nguồn thời gian thực với cảnh báo trực quan bằng màu sắc (Xanh lá: An toàn, Đỏ: Thiếu nguồn hoặc lỗi Socket).
4. **Khu vực Bản đồ số Leaflet GIS & IoT Containers:** Bản đồ số sắc nét với 5 điểm ghim kho bãi và các icon container đang chạy trên quốc lộ. Khi nhấn vào xe container, thẻ thông tin vi khí hậu IoT hiện ra ngay lập tức với 4 đồng hồ đo (Nhiệt độ, Độ ẩm, G-Force, Khóa cửa) cùng nút mô phỏng cảnh báo sự cố.
5. **Khu vực Tin tức công nghệ (TechNews) & Khuyến mãi:** Cập nhật các bài phân tích xu hướng vi xử lý, card đồ họa và danh sách các mã voucher giảm giá có nút "Sao chép mã" tiện lợi.
6. **Modal Thanh toán số (VNPay & MoMo):** Giao diện quét mã QR sinh động kèm đồng hồ đếm ngược xác thực và nút giả lập thanh toán thành công tức thì.
7. **Modal Hóa đơn điện tử VAT 10% & Tra cứu bưu kiện:** Bản thể hiện hóa đơn đầy đủ tiêu chuẩn tài chính, mã hóa đơn điện tử, thông tin khách hàng, bảng chi tiết tiền hàng, thuế suất VAT và nút in trực tiếp ra máy in/PDF.

---

## 3.4. ĐÁNH GIÁ KẾT QUẢ KIỂM THỬ (25 FORMAL TEST CASES)

Dưới đây là bảng tổng hợp kết quả thực thi 25 kịch bản kiểm thử:

| Nhóm chức năng | Mã kịch bản | Tên kịch bản kiểm thử | Kết quả | Ghi chú đánh giá |
| :--- | :--- | :--- | :---: | :--- |
| **Xác thực & RBAC** | `TC-AUTH-01` | Đăng nhập tài khoản hợp lệ & cấp JWT | **PASSED** | Token hợp lệ, chứa đúng role. |
| | `TC-AUTH-02` | Chuyển đổi nhanh vai trò kiểm thử | **PASSED** | Giao diện cập nhật tức thời theo quyền. |
| | `TC-AUTH-03` | Phân quyền truy cập API Quản trị | **PASSED** | Chặn người dùng thường, mã 403 Forbidden. |
| **PC Builder** | `TC-HW-01` | Kiểm tra tính tương thích Socket CPU & Mainboard | **PASSED** | Ngăn chọn LGA1700 cho CPU AM5. |
| | `TC-HW-02` | Kiểm tra chuẩn thế hệ RAM DDR4 vs DDR5 | **PASSED** | Báo lỗi ngay khi cắm RAM DDR4 vào main DDR5. |
| | `TC-HW-03` | Kiểm tra kích thước bo mạch chủ và thùng máy | **PASSED** | Chặn bo mạch chủ ATX vào vỏ Micro-ATX. |
| | `TC-HW-04` | Kiểm tra chiều dài Card màn hình GPU Clearance | **PASSED** | Cảnh báo khi GPU dài hơn khoang thùng máy. |
| | `TC-HW-05` | Tính toán công suất TDP & Headroom nguồn PSU | **PASSED** | Cảnh báo chính xác khi PSU thiếu công suất. |
| **AI Advisor** | `TC-AI-01` | Gợi ý cấu hình PC tối ưu theo ngân sách 16M | **PASSED** | Phân bổ ngân sách chuẩn Esports/Văn phòng. |
| | `TC-AI-02` | Gợi ý cấu hình PC Gaming AAA 25M & 45M | **PASSED** | Tối ưu Card đồ họa và dự báo FPS chính xác. |
| | `TC-AI-03` | Trợ lý ảo AI Chatbot tư vấn kỹ thuật 24/7 | **PASSED** | Phản hồi tự nhiên, chuẩn kiến thức phần cứng. |
| **Giỏ hàng & Đơn** | `TC-CART-01` | Thêm trọn bộ cấu hình PC Builder vào giỏ hàng | **PASSED** | 8 linh kiện được thêm đồng loạt với giá đúng. |
| | `TC-CART-02` | Áp dụng mã giảm giá Voucher hợp lệ | **PASSED** | Khấu trừ chính xác số tiền theo điều kiện. |
| | `TC-CART-03` | Khởi tạo đơn hàng thanh toán COD | **PASSED** | Đơn hàng tạo ở trạng thái PENDING thành công. |
| **Logistics Đa kho**| `TC-LOG-01` | Hiển thị tọa độ 5 kho bãi trên bản đồ Leaflet | **PASSED** | Các ghim hiển thị chính xác tọa độ quốc gia. |
| | `TC-LOG-02` | Tra cứu tồn kho chi nhánh phân tán | **PASSED** | Số lượng tồn kho trả về chính xác theo mã kho. |
| | `TC-LOG-03` | Điều chuyển tồn kho liên kho thành công | **PASSED** | Tồn kho kho gửi giảm, kho nhận tăng tương ứng. |
| **Cảm biến IoT** | `TC-IOT-01` | Tiếp nhận dữ liệu cảm biến thời gian thực | **PASSED** | Hiển thị đầy đủ Nhiệt độ, Độ ẩm, G-Force, Cửa. |
| | `TC-IOT-02` | Kích hoạt cảnh báo vi khí hậu vượt ngưỡng | **PASSED** | Đổi màu đỏ cảnh báo khi nhiệt độ $>28^\circ\text{C}$. |
| | `TC-IOT-03` | Kích hoạt cảnh báo chấn động va đập sốc $>2.0\text{G}$ | **PASSED** | Ghi nhận sự cố va đập cơ học nguy hiểm. |
| **Thanh toán & HĐ** | `TC-PAY-01` | Khởi tạo giao dịch VNPay HMAC-SHA512 | **PASSED** | Chuỗi băm bảo mật chính xác, tạo QR thành công. |
| | `TC-PAY-02` | Khởi tạo giao dịch MoMo HMAC-SHA256 | **PASSED** | Chữ ký số toàn vẹn, xác nhận thanh toán tức thì. |
| | `TC-PAY-03` | Tự động sinh Hóa đơn VAT 10% & Mã tra cứu | **PASSED** | Bảng hóa đơn chuẩn tài chính, in ấn sắc nét. |
| **Đối soát CSDL** | `TC-SYNC-01` | Kiểm toán đối soát dữ liệu song song | **PASSED** | Tỷ lệ đồng nhất 100% giữa SQL Server & Postgres. |
| | `TC-SYNC-02` | Tự động cân bằng tồn kho khi có phát sinh | **PASSED** | Cơ chế bù trừ hoạt động chính xác. |

---

\newpage

# CHƯƠNG 4: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 4.1. ĐÁNH GIÁ KẾT QUẢ ĐẠT ĐƯỢC
Sau 15 tuần nghiên cứu và thực nghiệm nghiêm túc, đề tài đã hoàn thành xuất sắc tất cả các mục tiêu đề ra ban đầu với các kết quả nổi bật:
1. **Làm chủ công nghệ và kiến trúc hiện đại:** Xây dựng thành công hệ thống phần mềm thương mại điện tử chuyên ngành trên nền tảng **Java Spring Boot 3.3.4**, áp dụng thành công mô hình **Dual-Database Architecture** kết hợp Microsoft SQL Server và PostgreSQL/PostGIS.
2. **Giải quyết bài toán kỹ thuật thực tế:** Xây dựng hoàn chỉnh công cụ **PC Builder** với bộ kiểm tra tương thích 8 bậc chuẩn xác, giúp người dùng loại bỏ hoàn toàn nguy cơ mua nhầm linh kiện không phù hợp.
3. **Ứng dụng thành công Trí tuệ nhân tạo (AI):** Hiện thực thuật toán tư vấn cấu hình tối ưu theo ngân sách, dự báo chỉ số khung hình FPS trên các tựa game và trợ lý ảo AI Chatbot tư vấn kỹ thuật trực tuyến 24/7.
4. **Ứng dụng công nghệ GIS và IoT Telemetry:** Tích hợp thành công bản đồ số Leaflet tương tác trực quan 5 kho tổng toàn quốc và hệ thống giám sát cảm biến vi khí hậu/chấn động của các container chở hàng giá trị cao.
5. **Hoàn thiện quy trình thương mại điện tử khép kín:** Tích hợp đầy đủ từ khâu tìm kiếm, giỏ hàng, áp mã giảm giá, thanh toán qua cổng số VNPay/MoMo, theo dõi tiến trình giao hàng 3 nhà mạng vận chuyển đến khâu xuất hóa đơn điện tử VAT 10%.
6. **Chất lượng giao diện và trải nghiệm:** Giao diện Cyber Tech Dark Theme hiện đại, tương thích hoàn toàn trên thiết bị di động, máy tính bảng và máy tính để bàn.
7. **Độ tin cậy cao:** Đạt tỷ lệ kiểm thử thành công $100\%$ qua 25 kịch bản kiểm thử formal.

## 4.2. NHỮNG ĐIỂM HẠN CHẾ
Bên cạnh những kết quả đạt được, đề tài vẫn còn một số điểm hạn chế do giới hạn về nguồn lực và thời gian:
1. Các cổng thanh toán VNPay và MoMo hiện tại đang vận hành trên môi trường mô phỏng (Sandbox Testing Environment) chứ chưa đấu nối trực tiếp với tài khoản doanh nghiệp thực tế có giấy phép ngân hàng.
2. Dữ liệu cảm biến IoT của các container hiện tại được tạo lập thông qua các máy phát dữ liệu telemetry ảo (Virtual Edge Telemetry Simulators) mô phỏng chính xác giao thức thực tế, chưa được lắp đặt trên các cảm biến phần cứng vật lý chuyên dụng (như ESP32/Arduino gắn sim 4G).
3. Thuật toán AI tư vấn hiện tại hoạt động dựa trên mô hình kết hợp Heuristic Optimization và Prompt Engineering, chưa được huấn luyện (Fine-tuning) trên tập dữ liệu benchmark độc quyền quy mô lớn của các phòng thí nghiệm phần cứng.

## 4.3. HƯỚNG PHÁT TRIỂN TRONG TƯƠNG LAI
Trong giai đoạn tiếp theo, hệ thống có thể được tiếp tục nâng cấp và mở rộng theo các hướng:
1. **Triển khai kiến trúc Microservices & Docker Swarm / Kubernetes:** Tách độc lập các module PC Builder, GIS Logistics, IoT Stream và Payment thành các container dịch vụ riêng biệt để tăng khả năng chịu tải lên hàng trăm nghìn người dùng đồng thời.
2. **Kết nối phần cứng IoT thực tế:** Lắp đặt vi điều khiển ESP32 tích hợp mô-đun GPS NEO-6M, cảm biến nhiệt độ - độ ẩm SHT30 và cảm biến gia tốc MPU6050 truyền dữ liệu qua giao thức MQTT/Kafka về máy chủ trung tâm.
3. **Nâng cấp AI với mô hình Machine Learning / LLM cục bộ:** Tích hợp mô hình ngôn ngữ lớn cục bộ (Local LLM như Llama 3 / Mistral) để phân tích ngôn ngữ tự nhiên sâu hơn và tự động quét dữ liệu giá thị trường linh kiện theo thời gian thực.
4. **Mở rộng tính năng 3D PC Builder:** Tích hợp thư viện WebGL/Three.js cho phép người dùng quan sát mô hình 3D của thùng máy PC và trực quan hóa từng linh kiện khi lắp ráp vào thùng máy.

---

\newpage

# TÀI LIỆU THAM KHẢO

1. **Craig Walls (2022)**, *Spring in Action, Sixth Edition*, Manning Publications, New York.
2. **Christian Bauer, Gavin King, Gary Gregory (2015)**, *Java Persistence with Hibernate, Second Edition*, Manning Publications.
3. **Regina Obe, Leo Hsu (2021)**, *PostGIS in Action, Third Edition*, Manning Publications.
4. **Martin Fowler (2012)**, *Patterns of Enterprise Application Architecture*, Addison-Wesley Professional.
5. **Robert C. Martin (2017)**, *Clean Architecture: A Craftsman's Guide to Software Structure and Design*, Prentice Hall.
6. **OpenStreetMap Foundation (2024)**, *OpenStreetMap API and Tile Usage Policy*, https://www.openstreetmap.org.
7. **Vladimir Agafonkin (2024)**, *Leaflet - an open-source JavaScript library for mobile-friendly interactive maps*, https://leafletjs.com.
8. **VNPay (2024)**, *Tài liệu tích hợp cổng thanh toán điện tử VNPAY-QR qua API (Chuẩn HMAC-SHA512)*, Công ty Cổ phần Giải pháp Thanh toán Việt Nam.
9. **MoMo (2024)**, *MoMo Payment Platform Developer Documentation (Chuẩn HMAC-SHA256)*, M_Service JSC.
10. **Bộ Khoa học và Công nghệ (2020)**, *Tiêu chuẩn Quốc gia TCVN 12849:2020 về Phần mềm máy tính - Yêu cầu chất lượng và hướng dẫn đánh giá*.

---

\newpage

# PHỤ LỤC: HƯỚNG DẪN CÀI ĐẶT VÀ VẬN HÀNH HỆ THỐNG

### 1. Yêu cầu môi trường vận hành
- Hệ điều hành: macOS, Linux (Ubuntu/Debian/CentOS) hoặc Windows 10/11.
- Môi trường thực thi Java: JDK 17 trở lên (Hệ thống đã được kiểm thử tương thích hoàn hảo trên Java 17 và Java 26 LTS).
- Công cụ quản lý dự án: Apache Maven 3.8+.
- Trình duyệt Web: Google Chrome, Microsoft Edge, Mozilla Firefox hoặc Safari phiên bản mới nhất.

### 2. Các bước khởi chạy ứng dụng
Mở cửa sổ dòng lệnh (Terminal / Command Prompt) tại thư mục gốc của dự án (`/Users/MAC/Downloads/DACN`) và thực hiện:

```bash
# 1. Biên dịch toàn bộ mã nguồn hệ thống
mvn clean compile -o

# 2. Khởi chạy máy chủ ứng dụng Spring Boot
mvn spring-boot:run -o
```

Khi màn hình hiển thị thông báo `Started TechStoreApplication in ... seconds (process running on port 8080)`, mở trình duyệt web và truy cập địa chỉ:
```
http://localhost:8080
```

### 3. Danh sách tài khoản kiểm thử mặc định

| Vai trò kiểm thử | Email đăng nhập | Mật khẩu mặc định | Ghi chú quyền hạn |
| :--- | :--- | :--- | :--- |
| **Khách hàng (Customer)** | `customer@techstore.vn` | `Customer@123` | Mua hàng, build PC, thanh toán, xem hóa đơn |
| **Quản lý kho (Staff)** | `warehouse@techstore.vn` | `Staff@123` | Quản lý 5 kho, theo dõi container & IoT |
| **Quản trị viên (Admin)** | `admin@techstore.vn` | `Admin@123` | Quản trị toàn hệ thống, đối soát CSDL song song |

*(Người dùng cũng có thể sử dụng thanh công cụ **Demo Role Switcher** ở góc phải màn hình để chuyển đổi vai trò ngay lập tức chỉ với một cú nhấp chuột mà không cần đăng nhập lại).*
