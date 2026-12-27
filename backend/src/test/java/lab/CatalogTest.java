package lab;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:catalog", "app.seed.profile=SMALL"})
@AutoConfigureMockMvc
class CatalogTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    @Test void products() throws Exception {
        mvc.perform(get("/api/products?size=2&sort=price,desc"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(100))
            .andExpect(jsonPath("$.content[0].id").value(100));
        mvc.perform(get("/api/products?keyword=SKU-00001"))
            .andExpect(jsonPath("$.content[0].stockQuantity").value(6));
        mvc.perform(get("/api/products?page=999")).andExpect(jsonPath("$.content").isEmpty());
        mvc.perform(get("/api/products?sort=bad,desc")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/products?size=201")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/products?category=missing")).andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test void productWriteAndAtomicDeletion() throws Exception {
        String url = "/api/products";
        String input = """
            {"sku":"lab-a","productName":"Camera","categoryId":1,"brandId":2,"price":100,"cost":80,"active":true}
            """;
        mvc.perform(post(url).contentType("application/json").content(input.replace("100","-1")))
            .andExpect(status().isBadRequest());
        mvc.perform(post(url).contentType("application/json").content(input.replace("}",",\"stockQuantity\":-1}")))
            .andExpect(status().isBadRequest());
        var saved = mvc.perform(post(url).contentType("application/json").content(input))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.stockQuantity").value(0))
            .andExpect(jsonPath("$.sku").value("LAB-A")).andReturn().getResponse();
        long id = json.readTree(saved.getContentAsString()).get("id").asLong();
        mvc.perform(post(url).contentType("application/json").content(input))
            .andExpect(status().isConflict());
        mvc.perform(put(url+"/"+id).contentType("application/json").content(input.replace("100","230")))
            .andExpect(jsonPath("$.price").value(230));
        mvc.perform(post(url+"/bulk-delete").contentType("application/json").content("{\"ids\":[1,"+id+"]}"))
            .andExpect(status().isConflict());
        mvc.perform(get(url+"/"+id)).andExpect(jsonPath("$.price").value(230));
        mvc.perform(delete(url+"/"+id)).andExpect(status().isNoContent());
        mvc.perform(get(url+"/"+id)).andExpect(status().isNotFound());

        var ids = new java.util.ArrayList<Long>();
        for (String sku : java.util.List.of("batch1","batch2")) {
            var result = mvc.perform(post(url).contentType("application/json").content(input.replace("lab-a",sku)))
                .andExpect(status().isCreated()).andReturn().getResponse();
            ids.add(json.readTree(result.getContentAsString()).get("id").asLong());
        }
        mvc.perform(post(url+"/bulk-delete").contentType("application/json").content("{\"ids\":"+ids+"}"))
            .andExpect(status().isNoContent());
        for (long item : ids) mvc.perform(get(url+"/"+item)).andExpect(status().isNotFound());
    }

    @Test void stockChangesAndRollback() throws Exception {
        String url="/api/inventory";
        String input="""
            {"warehouseId":10,"productId":1,"quantity":30,"reservedQuantity":4,"reorderLevel":2,"location":"LAB"}
            """.strip();
        var result=mvc.perform(post(url).contentType("application/json").content(input))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.availableQuantity").value(26))
            .andReturn().getResponse();
        long id=json.readTree(result.getContentAsString()).get("inventoryId").asLong();
        mvc.perform(get(url+"?warehouseId=10&keyword=SKU-00001"))
            .andExpect(jsonPath("$.totalElements").value(1));
        mvc.perform(put(url+"/"+id).contentType("application/json").content(input.replace("30","40")))
            .andExpect(jsonPath("$.availableQuantity").value(36));
        mvc.perform(get("/api/products/1")).andExpect(jsonPath("$.stockQuantity").value(46));
        String batch="{\"deleted\":["+id+"],\"changes\":["+input+","+input+"]}";
        mvc.perform(post(url+"/batch").contentType("application/json").content(batch))
            .andExpect(status().isConflict());
        mvc.perform(post(url+"/batch").contentType("application/json").content(batch.replace("30","1")))
            .andExpect(status().isBadRequest());
        mvc.perform(get(url+"/"+id)).andExpect(jsonPath("$.quantity").value(40));
        mvc.perform(delete(url+"/"+id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/products/1")).andExpect(jsonPath("$.stockQuantity").value(6));
    }

    @Test void orderTotalsAndNestedItems() throws Exception {
        String url="/api/orders";
        String item="{\"productId\":2,\"quantity\":2,\"unitPrice\":10.25}";
        String body="""
            {"orderNumber":"LAB-01","customerId":1,"orderDate":"2026-01-01","discount":1,
            "orderStatus":"PENDING","paymentStatus":"UNPAID","items":[%s]}
            """.formatted(item);
        mvc.perform(post(url).contentType("application/json").content(body.replace("\"discount\":1","\"discount\":100")))
            .andExpect(status().isBadRequest());
        mvc.perform(post(url).contentType("application/json").content(body.replace("\"discount\":1","\"discount\":1,\"tax\":0")))
            .andExpect(status().isBadRequest());
        var result=mvc.perform(post(url).contentType("application/json").content(body))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.order.finalAmount").value(21.45))
            .andReturn().getResponse();
        String path=url+"/"+json.readTree(result.getContentAsString()).at("/order/orderId").asLong();
        mvc.perform(get(url+"?keyword=LAB-01&status=PENDING")).andExpect(jsonPath("$.totalElements").value(1));
        var added=mvc.perform(post(path+"/items").contentType("application/json").content(item))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.order.finalAmount").value(44))
            .andReturn().getResponse();
        String line=path+"/items/"+json.readTree(added.getContentAsString()).at("/items/1/itemId").asLong();
        mvc.perform(put(line).contentType("application/json").content(item.replace("10.25","100")))
            .andExpect(jsonPath("$.order.totalAmount").value(220.5));
        mvc.perform(get(line)).andExpect(jsonPath("$.quantity").value(2));
        mvc.perform(delete(line)).andExpect(status().isNoContent());
        mvc.perform(get(path)).andExpect(jsonPath("$.order.finalAmount").value(21.45));
        mvc.perform(put(path).contentType("application/json").content(body.replace("PENDING","COMPLETED")))
            .andExpect(status().isBadRequest());
        mvc.perform(delete(path)).andExpect(status().isNoContent());
        mvc.perform(get(path)).andExpect(status().isNotFound());
    }

    @Test void dashboardAndImport() throws Exception {
        mvc.perform(get("/api/dashboard")).andExpect(status().isOk())
            .andExpect(jsonPath("$.monthly[0].amount").isNumber())
            .andExpect(jsonPath("$.products").value(100));
        mvc.perform(get("/api/products?lowStock=true")).andExpect(status().isOk());
        var input="""
            {"sku":"IMPORT-1","productName":"Keyboard","categoryId":1,"brandId":2,"price":100,"cost":80,"active":true}
            """;
        mvc.perform(post("/api/products/import").contentType("application/json")
            .content("{\"rows\":["+input+","+input+"]}")).andExpect(status().isConflict());
        mvc.perform(get("/api/products?keyword=IMPORT-1")).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/transactions?from=2026-01-01&to=2025-01-01")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/transactions/benchmark?page=1")).andExpect(jsonPath("$.content").isEmpty());
        mvc.perform(get("/api/transactions/benchmark?sort=expense,desc")).andExpect(jsonPath("$.size").value(5000));
        mvc.perform(get("/api/employees?departmentId=2&sort=salary,desc")).andExpect(jsonPath("$.content[0].departmentId").value(2));
        mvc.perform(get("/api/customers?country=Korea&city=Seoul")).andExpect(jsonPath("$.content[0].city").value("Seoul"));
    }

    @ParameterizedTest
    @ValueSource(strings={"employees","customers","transactions"})
    void businessCrud(String resource) throws Exception {
        String url="/api/"+resource;
        String key=switch(resource) {
            case "employees" -> "employeeId";
            case "customers" -> "customerId";
            default -> "transactionId";
        };
        String body=switch(resource) {
            case "employees" -> """
                {"employeeCode":"EMP-LAB","fullName":"Lab","departmentId":2,"position":"Sales","salary":200,
                "email":"lab@example.org","hireDate":"2025-06-01","employmentStatus":"ACTIVE","performanceScore":80}
                """;
            case "customers" -> """
                {"customerCode":"CU-LAB","customerName":"Lab","country":"Vietnam","city":"Hue",
                "email":"lab@example.org","customerType":"Retail","loyaltyLevel":"Gold"}
                """;
            default -> """
                {"transactionDate":"2025-01-01","departmentId":2,"category":"Lab","revenue":50,"expense":100,"tax":10}
                """;
        };
        var result=mvc.perform(post(url).contentType("application/json").content(body))
            .andExpect(status().isCreated()).andReturn().getResponse();
        String path=url+"/"+json.readTree(result.getContentAsString()).get(key).asLong();
        mvc.perform(get(path)).andExpect(status().isOk());
        if(resource.equals("transactions")) mvc.perform(get(path)).andExpect(jsonPath("$.netAmount").value(-60));
        mvc.perform(put(path).contentType("application/json").content(body.replace("Lab","Updated")))
            .andExpect(status().isOk());
        mvc.perform(delete(path)).andExpect(status().isNoContent());
        mvc.perform(get(path)).andExpect(status().isNotFound());
    }

    @ParameterizedTest
    @ValueSource(strings={"categories","warehouses","departments"})
    void crud(String resource) throws Exception {
        String url="/api/"+resource;
        String body="{\"name\":\"Lab\"}";
        mvc.perform(post(url).contentType("application/json").content("{}"))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields.name").exists());
        var response=mvc.perform(post(url).contentType("application/json").content(body))
            .andExpect(status().isCreated()).andReturn().getResponse();
        String item=url+"/"+json.readTree(response.getContentAsString()).get("id").asLong();
        mvc.perform(get(item)).andExpect(jsonPath("$.name").value("Lab"));
        mvc.perform(get(url+"?keyword=lab")).andExpect(jsonPath("$.totalElements").value(1));
        mvc.perform(post(url).contentType("application/json").content(body)).andExpect(status().isConflict());
        mvc.perform(put(item).contentType("application/json").content(body.replace("Lab","Updated")))
            .andExpect(jsonPath("$.name").value("Updated"));
        mvc.perform(delete(item)).andExpect(status().isNoContent());
        mvc.perform(get(item)).andExpect(status().isNotFound());
    }
}
