package com.elearning.controller;

import com.elearning.model.CourseCategory;
import com.elearning.model.CourseStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CourseResponse {
    private Integer id;
    private String name;
    private String description;
    private Double price;
    private CourseCategory category;
    private CourseStatus status;
    private String image;
    private Integer instructorId;
    private String instructorName;
    private Double averageRating;
    private Integer reviewCount;
    private Double duration;
    private Integer lessons;
    private String highlights;
}
