package lab.service;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DashboardService {
    public record Point(String label,BigDecimal amount) {}
    public record Summary(long products,long customers,long orders,long employees,BigDecimal revenue,
        long lowStock,long pending,List<Point> monthly,List<Point> sales,List<Point> statuses,List<Point> inventory) {}

    private final JdbcTemplate db;

    private long count(String sql) { return db.queryForObject(sql,Long.class); }

    private List<Point> series(String sql) {
        return db.query(sql,(rs,n)->new Point(rs.getString(1),rs.getBigDecimal(2)));
    }

    @Transactional(readOnly=true)
    public Summary summary() {
        return new Summary(count("select count(*) from product"),count("select count(*) from customer"),
            count("select count(*) from sales_order"),count("select count(*) from employee"),
            db.queryForObject("select coalesce(sum(revenue),0) from financial_transaction", BigDecimal.class),
            count("select count(distinct product_id) from inventory where quantity-reserved_quantity<=reorder_level"),
            count("select count(*) from sales_order where order_status='PENDING'"),
            series("select formatdatetime(transaction_date,'yyyy-MM') as m,sum(revenue) from financial_transaction group by m order by m desc limit 12"),
            series("select formatdatetime(order_date,'yyyy-MM') as m,count(*) from sales_order group by m order by m desc limit 12"),
            series("select order_status,count(*) from sales_order group by order_status order by order_status"),
            series("select w.name,sum(i.quantity) from warehouse w join inventory i on i.warehouse_id=w.id group by w.name order by 2 desc limit 8"));
    }
}
