package com.enterprise.realgrid;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:realgriderptest;DB_CLOSE_DELAY=-1",
    "app.seed.enabled=true",
    "app.seed.profile=SMALL"
})
class AppIntegrationTest {
    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper mapper;

    @Test
    void rendersAllThymeleafPages() throws Exception {
        String[] pages = {
            "/", "/dashboard", "/products", "/inventory",
            "/orders", "/orders/1", "/customers", "/employees", "/finance", "/settings"
        };
        for (String page : pages) {
            mvc.perform(get(page))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_HTML))
                .andExpect(content().string(containsString("RealGrid ERP")));
        }
    }

    @Test
    void servesOfflineRealGridAssets() throws Exception {
        mvc.perform(get("/vendor/realgrid/main.js")).andExpect(status().isOk());
        mvc.perform(get("/vendor/realgrid/realgrid-style.css")).andExpect(status().isOk());
        mvc.perform(get("/vendor/realgrid/realgrid-dark.css")).andExpect(status().isOk());
        mvc.perform(get("/vendor/jszip/jszip.min.js")).andExpect(status().isOk());
    }

    @Test
    void dashboardAndCatalogApiWork() throws Exception {
        mvc.perform(get("/api/dashboard"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.products").value(100))
            .andExpect(jsonPath("$.monthly", hasSize(greaterThan(0))));

        String created = mvc.perform(post("/api/products")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "sku": "SKU-TEST-999",
                      "productName": "Sản phẩm kiểm thử",
                      "categoryId": 1,
                      "brandId": 1,
                      "price": 1500000,
                      "cost": 1000000,
                      "active": true
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.sku").value("SKU-TEST-999"))
            .andReturn().getResponse().getContentAsString();

        long id = mapper.readTree(created).get("id").asLong();

        mvc.perform(put("/api/products/" + id)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "sku": "SKU-TEST-999",
                      "productName": "Sản phẩm đã cập nhật",
                      "categoryId": 1,
                      "brandId": 1,
                      "price": 1750000,
                      "cost": 1100000,
                      "active": false
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("DISCONTINUED"));

        mvc.perform(delete("/api/products/" + id))
            .andExpect(status().isNoContent());
    }

    @Test
    void inventoryValidationRejectsOversoldReservation() throws Exception {
        mvc.perform(post("/api/inventory/batch")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "changes": [
                        {
                          "warehouseId": 1,
                          "productId": 1,
                          "quantity": 5,
                          "reservedQuantity": 10,
                          "reorderLevel": 2,
                          "location": "A-1"
                        }
                      ],
                      "deleted": []
                    }
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("VALIDATION"));
    }

    @Test
    void ordersEmployeesCustomersFinanceEndpointsRespond() throws Exception {
        mvc.perform(get("/api/orders?size=5&sort=finalAmount,desc")).andExpect(status().isOk())
            .andExpect(jsonPath("$.content", hasSize(5)));
        mvc.perform(get("/api/customers?size=5&sort=customerCode,asc")).andExpect(status().isOk())
            .andExpect(jsonPath("$.content", hasSize(5)));
        mvc.perform(get("/api/employees?size=5&sort=salary,desc")).andExpect(status().isOk())
            .andExpect(jsonPath("$.content", hasSize(5)));
        mvc.perform(get("/api/transactions?size=5&sort=transactionDate,desc")).andExpect(status().isOk())
            .andExpect(jsonPath("$.content", hasSize(5)));
    }

    @Test
    void orderLifecycleAndInventoryCrudWorkWithMyBatis() throws Exception {
        String createdOrder = mvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "orderNumber": "SO-MB-9001",
                      "customerId": 1,
                      "orderDate": "2026-12-29",
                      "discount": 100000,
                      "paymentStatus": "UNPAID",
                      "orderStatus": "PENDING",
                      "items": [
                        { "productId": 1, "quantity": 2, "unitPrice": 1500000 }
                      ]
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.order.orderNumber").value("SO-MB-9001"))
            .andExpect(jsonPath("$.order.finalAmount").value(3190000))
            .andExpect(jsonPath("$.items", hasSize(1)))
            .andReturn().getResponse().getContentAsString();

        long orderId = mapper.readTree(createdOrder).get("order").get("orderId").asLong();
        mvc.perform(delete("/api/orders/" + orderId)).andExpect(status().isNoContent());

        // Verify sort column injection attempt is rejected
        mvc.perform(get("/api/products?sort=id;drop+table+product,asc"))
            .andExpect(status().isBadRequest());
    }
}
