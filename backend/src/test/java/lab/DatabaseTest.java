package lab;

import lab.config.DataSeeder;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:lab", "app.seed.profile=SMALL"})
class DatabaseTest {
    @Autowired JdbcTemplate db;
    @Autowired DataSeeder seed;

    @Test void integrityAndRestart() {
        seed.run(null);
        assertEquals(100, db.queryForObject("select count(*) from product", Integer.class));
        assertEquals(0, db.queryForObject("""
            select count(*) from sales_order o where final_amount<>total_amount-discount+tax
            or total_amount<>(select sum(quantity*unit_price) from order_item where sales_order_id=o.id)
            """, Integer.class));
        assertThrows(DataIntegrityViolationException.class, () -> db.update("delete from category where id=1"));
        assertThrows(DataIntegrityViolationException.class, () -> db.update("update product set sku='SKU-00001' where id=2"));
    }
}
