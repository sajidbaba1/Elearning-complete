# Elearning Course Selling Project - Implementation Plan

This project is a 100% feature-parity replica of the **Wedding Multivendor** project, adapted for an Elearning platform.

## 🚀 Tech Stack
- **Backend**: Java 17, Spring Boot 3.x, Spring Security (JWT), MySQL
- **Frontend**: React 18, Vite, Tailwind CSS, Material UI (Icons), Framer Motion
- **Database**: MySQL (Database name: `elearning_db`)

## 🛠️ Feature Mapping & Translation

### 1. User Roles
- **STUDENT** (Mapped from Customer)
- **INSTRUCTOR** (Mapped from Vendor)
- **ADMIN/SUPER_ADMIN** (Mapped from Admin)

### 2. Core Modules
| Feature | Elearning Project | Reference (Wedding Multivendor) | Status |
| :--- | :--- | :--- | :--- |
| **Product** | Courses | Wedding Services | Pending |
| **Transaction** | Enrollment | Booking | Pending |
| **Home Page** | Course Catalog | Service Grid | Pending |
| **Finance** | Wallet & Credits | Wallet & Wallet Balance | Pending |
| **Communication** | Instructor-Student Chat | Vendor-Customer Chat | Pending |
| **Feedback** | Course Reviews | Service Reviews | Pending |
| **Planning** | Learning Calendar | Booking Calendar | Pending |

### 3. Visual Aesthetic
- **Glassmorphism**: High-end translucent cards and modals.
- **Dynamic Greeting**: Time-based greetings on all dashboards.
- **Micro-animations**: Hover effects, smooth transitions, and 3D carousels.
- **Mobile Responsive**: 100% responsive for all screen sizes.

## 📅 Roadmap

### Phase 1: Backend Development
- [ ] Initialize Spring Boot project structure.
- [ ] Implement Models (User, Course, Enrollment, Wallet, Review, etc.).
- [ ] Configure Security & JWT.
- [ ] Business logic for Course allocation and Enrollment.
- [ ] Database auto-initialization.

### Phase 2: Frontend Development
- [ ] Setup React + Vite structure.
- [ ] Implement Core Components (Navbar, Sidebar, GlassCard, GenericModal).
- [ ] Student Dashboard & Course Explorer.
- [ ] Instructor Dashboard & Course Management.
- [ ] Admin Dashboard & Approvals.
- [ ] Chat & Notification systems.

### Phase 3: Integration & Testing
- [ ] API Connection.
- [ ] Mock Payment flow (Wallet).
- [ ] Responsive UI Audit.

---
*Created by Antigravity AI - Reference: Wedding Multivendor*
