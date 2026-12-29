package com.enterprise.realgrid.exception;

import java.util.HashMap;
import java.util.Map;
import java.util.NoSuchElementException;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice(annotations = RestController.class)
public class ApiExceptionHandler {
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Problem {
        private String code;
        private String message;
        private Map<String, String> fields;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Problem invalid(MethodArgumentNotValidException e) {
        var fields = new HashMap<String, String>();
        e.getFieldErrors().forEach(err -> fields.put(err.getField(), err.getDefaultMessage()));
        return new Problem("VALIDATION", "Dữ liệu không hợp lệ, vui lòng kiểm tra lại các trường đánh dấu.", fields);
    }

    @ExceptionHandler({
        IllegalArgumentException.class,
        MethodArgumentTypeMismatchException.class,
        HttpMessageNotReadableException.class
    })
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Problem badRequest(Exception e) {
        String msg = (e instanceof IllegalArgumentException && e.getMessage() != null && !e.getMessage().isBlank())
            ? e.getMessage()
            : "Kiểm tra tham số và dữ liệu gửi lên.";
        return new Problem("BAD_REQUEST", msg, Map.of());
    }

    @ExceptionHandler(NoSuchElementException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    Problem missing() {
        return new Problem("NOT_FOUND", "Không tìm thấy bản ghi yêu cầu.", Map.of());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Problem conflict() {
        return new Problem("CONFLICT", "Trùng mã/SKU hoặc dữ liệu đang được liên kết bởi bản ghi khác.", Map.of());
    }
}
