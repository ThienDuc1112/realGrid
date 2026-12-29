package com.enterprise.realgrid.config;

import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataSeeder implements ApplicationRunner {
    private final JdbcTemplate db;

    @Value("${app.seed.profile:MEDIUM}")
    private String profile;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        int products = switch (profile.toUpperCase(Locale.ROOT)) {
            case "SMALL" -> 100;
            case "MEDIUM" -> 1000;
            case "LARGE" -> 10000;
            default -> throw new IllegalArgumentException("Unknown seed profile: " + profile);
        };

        db.execute("create table if not exists seed_history (version int primary key, profile varchar(20))");
        Integer seeded = db.queryForObject("select count(*) from seed_history where version=1", Integer.class);
        if (seeded != null && seeded > 0) return;

        insert(30, "category(id,name)",
            "x, array_get(array['Máy tính','Màn hình','Bàn phím','Tai nghe','Máy ảnh'],mod(x-1,5)+1) || ' ' || ceil(x/5.0)");
        insert(100, "brand(id,name)",
            "x, array_get(array['Samsung','Dell','Asus','Sony','Canon'],mod(x-1,5)+1) || ' ' || ceil(x/5.0)");
        insert(20, "warehouse(id,name)",
            "x, 'Kho ' || case when mod(x,2)=0 then 'Hà Nội ' else 'Đà Nẵng ' end || x");
        insert(30, "department(id,name)",
            "x, array_get(array['Kinh doanh','Kỹ thuật','Vận hành'],mod(x-1,3)+1) || ' ' || ceil(x/3.0)");
        insert(products,
            "product(id,sku,product_name,category_id,brand_id,price,cost,status,active,created_at,updated_at)", """
            x, 'SKU-' || lpad(x,5,'0'),
            array_get(array['Laptop Galaxy Book','Màn hình UltraSharp','Bàn phím ROG','Tai nghe WH','Máy ảnh EOS'],mod(x-1,5)+1) || ' ' || x,
            mod(x-1,30)+1, mod(x-1,100)+1, 500000+mod(x,200)*50000, 400000+mod(x,200)*40000,
            case when mod(x,13)=0 then 'DISCONTINUED' else 'ACTIVE' end, mod(x,13)<>0,
            dateadd(day,mod(x,365),date '2024-01-01'), date '2026-10-01'
            """);
        insert(products * 3,
            "inventory(id,warehouse_id,product_id,quantity,reserved_quantity,reorder_level,location,last_updated)", """
            x, mod(x-1,20)+1, floor((x-1)/3.0)+1, mod(x,120), mod(x,4), 10,
            case when mod(x,9)<>0 then 'A-' || mod(x,50) end, date '2026-10-01'
            """);
        String person = "array_get(array['Lê Minh Anh','Trần Ngọc Hà','Alex Morgan','Phạm Bảo Nam','Lina Park'],mod(x-1,5)+1)";
        insert(products / 2,
            "customer(id,customer_code,customer_name,email,phone,country,city,customer_type,loyalty_level,registered_at)",
            "x,'KH-'||x," + person + ", 'kh'||x||'@example.org', case when mod(x,7)<>0 then '09'||lpad(x,8,'0') end," +
            "case when mod(x,5)=0 then 'Korea' else 'Vietnam' end, case when mod(x,5)=0 then 'Seoul' else 'Hà Nội' end," +
            "case when mod(x,4)=0 then 'Enterprise' else 'Retail' end, case when mod(x,3)=0 then 'Gold' else 'Silver' end, date '2024-01-01'");
        insert(Math.max(10, products / 10),
            "employee(id,employee_code,full_name,department_id,position_name,salary,email,phone,hire_date,employment_status,performance_score)",
            "x,'NV-'||x," + person + ",mod(x,30)+1," +
            "array_get(array['Specialist','Senior Analyst','Team Lead','Manager'],mod(x-1,4)+1)," +
            "12000000+mod(x,40)*500000,'nv'||x||'@example.org'," +
            "case when mod(x,6)<>0 then '098'||lpad(x,7,'0') end," +
            "dateadd(day,-x,date '2025-06-01'),'ACTIVE',mod(x,101)");
        insert(products * 5,
            "sales_order(id,order_number,customer_id,order_date,total_amount,discount,tax,final_amount,payment_status,order_status)", """
            x,'SO-'||x,mod(x-1,%d)+1,dateadd(day,mod(x,730),date '2024-11-01'),
            3000000+mod(x,100)*30000, 100000, 290000+mod(x,100)*3000, 3190000+mod(x,100)*33000,
            case when mod(x,4)<2 then 'PAID' else 'UNPAID' end,
            array_get(array['COMPLETED','SHIPPED','PENDING','CANCELLED'],mod(x,4)+1)
            """.formatted(products / 2));
        insert(products * 15,
            "order_item(id,sales_order_id,product_id,quantity,unit_price)",
            "x,ceil(x/3.0),mod(x-1," + products + ")+1,1,1000000+mod(ceil(x/3.0),100)*10000");
        insert(products * 10,
            "financial_transaction(id,transaction_date,department_id,category,revenue,expense,tax)", """
            x,dateadd(day,mod(x,730),date '2024-11-01'),mod(x,30)+1,
            case when mod(x,7)=0 then 'Dịch vụ' when mod(x,11)=0 then 'Bảo trì' else 'Bán hàng' end,
            mod(x,200)*100000,mod(x,71)*120000,mod(x,200)*10000
            """);
        db.update("insert into seed_history values(1,?)", profile.toUpperCase(Locale.ROOT));
    }

    private void insert(int count, String target, String columns) {
        String sql = "insert into " + target + " select " + columns + " from system_range(?,?)";
        for (int start = 1; start <= count; start += 2000) {
            db.update(sql, start, Math.min(start + 1999, count));
        }
    }
}
