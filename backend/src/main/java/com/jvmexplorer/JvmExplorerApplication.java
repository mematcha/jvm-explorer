package com.jvmexplorer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class JvmExplorerApplication {
    public static void main(String[] args) {
        SpringApplication.run(JvmExplorerApplication.class, args);
    }
}
