
package com.wtn.resilience.controller;

import com.wtn.resilience.service.DownstreamService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/demo")
public class DemoController {
    private final DownstreamService downstreamService;

    public DemoController(DownstreamService downstreamService) {
        this.downstreamService = downstreamService;
    }

    @GetMapping("/call")
    public String call() {
        return downstreamService.call();
    }
}
