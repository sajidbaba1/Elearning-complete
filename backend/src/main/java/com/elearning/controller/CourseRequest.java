package com.elearning.controller;

import com.elearning.model.CourseCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CourseRequest {
    private String name;
    private String description;
    private Double price;
    private CourseCategory category;
    private String image;
    private Double duration;
    private Integer lessons;
    private String highlights;
}
