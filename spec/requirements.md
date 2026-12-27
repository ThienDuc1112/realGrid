# Yêu cầu gốc — RealGrid Enterprise Lab

~~~~text
# ROLE

You are a Senior Fullstack Software Engineer, React Architect,
Spring Boot Developer, and RealGrid2 Expert.

Your task is to design and implement a complete enterprise-grade
web application called:

"RealGrid Enterprise Lab"

This application is both:

1. A realistic enterprise management system.
2. A comprehensive learning platform for RealGrid2.

The PRIMARY goal is to help developers learn RealGrid2 from
beginner to advanced level through practical, interactive examples.

The application must look and behave like a professional enterprise
application used in real companies.

IMPORTANT:
Do not create a collection of disconnected demo components.

Instead, build a cohesive enterprise application with realistic
business modules, reusable architecture, and integrated RealGrid
learning experiences.

Every important RealGrid feature should have:

- A working demonstration
- Realistic sample data
- Interactive controls
- Explanation of the feature
- Source code examples
- Practical use cases
- A dedicated learning section where appropriate

The project must be fully runnable locally.

==================================================
1. TECHNOLOGY STACK
==================================================

FRONTEND

- ReactJS
- JavaScript (ES2022+) and JSX
- Vite
- React Router
- TanStack Query
- Axios
- Zustand
- Ant Design
- RealGrid2
- CSS Modules or Tailwind CSS
- React Hook Form
- Zod
- Day.js
- Lucide React

BACKEND

- Java 21
- Spring Boot 3.x
- Spring Web
- Spring Data JPA
- Spring Validation
- H2 Database
- Lombok
- Maven

DATABASE

- H2 Database
- File-based persistence
- Automatic schema initialization
- Automatic seed data initialization

No authentication is required initially.

No Docker is required.

No external database is required.

Keep the backend simple.

Focus most development effort on the frontend
and RealGrid functionality.

IMPORTANT REALGRID REQUIREMENTS

Use the official RealGrid2 JavaScript library.

Official documentation:

https://docs.realgrid.com/

Follow the actual RealGrid2 API.

Do not invent RealGrid APIs, properties, methods,
events, or configuration options.

Verify APIs against the installed RealGrid version
and official documentation.

If an API is uncertain, mark it as requiring
verification instead of inventing an implementation.

Do not use AG Grid, MUI DataGrid, Handsontable,
or another grid library as a replacement.

If RealGrid requires a license or evaluation key,
provide a documented configuration mechanism.

Never hardcode license keys.

==================================================
2. PROJECT STRUCTURE
==================================================

Create a monorepo:

realgrid-enterprise-lab/
|
|-- frontend/
|   |-- src/
|   |   |-- app/
|   |   |-- components/
|   |   |-- layouts/
|   |   |-- features/
|   |   |-- hooks/
|   |   |-- services/
|   |   |-- stores/
|   |   |-- schemas/
|   |   |-- utils/
|   |   |-- constants/
|   |   |-- styles/
|   |   |-- router/
|   |   |-- realgrid/
|   |
|   |-- package.json
|   |-- vite.config.js
|   |-- jsconfig.json
|
|-- backend/
|   |-- src/main/java/
|   |-- src/main/resources/
|   |-- pom.xml
|
|-- docs/
|   |-- architecture/
|   |-- realgrid/
|   |-- api/
|   |-- learning/
|
|-- README.md

Frontend architecture should be feature-based.

Each business feature should contain:

- components
- pages
- hooks
- services
- schemas
- constants
- grid configurations

Example:

features/
  products/
    components/
      ProductGrid.jsx
      ProductToolbar.jsx
      ProductFilter.jsx
      ProductForm.jsx

    pages/
      ProductListPage.jsx

    hooks/
      useProducts.js

    services/
      productApi.js

    grid/
      productFields.js
      productColumns.js
      productStyles.js
      productEvents.js

    schemas/
      product.schema.js

==================================================
3. UI/UX DESIGN
==================================================

Build a modern enterprise admin dashboard.

The design should resemble a professional ERP,
inventory management, or enterprise operations system.

DESIGN PRINCIPLES

- Clean
- Professional
- Modern
- Minimal
- Consistent
- Data-dense but readable
- Responsive
- Accessible
- Easy to navigate

LAYOUT

Left Sidebar:
- Dashboard
- Product Management
- Inventory Management
- Sales Management
- Customer Management
- Employee Management
- Financial Management
- RealGrid Learning Center
- Advanced Grid Playground
- Settings

Top Header:
- Breadcrumb
- Global search
- Notifications
- Theme toggle
- User avatar

Main Content:
- Page title
- Description
- Summary cards
- Search filters
- Action toolbar
- RealGrid table
- Pagination
- Status information

DESIGN SYSTEM

Use Ant Design for:

- Forms
- Modals
- Drawers
- Buttons
- Tabs
- Select
- DatePicker
- Notifications
- Tooltips
- Dropdowns

Use RealGrid2 for all major data tables.

Do not replace RealGrid with Ant Design Table.

Implement:

- Light theme
- Dark theme
- Consistent spacing
- Professional typography
- Loading skeletons
- Empty states
- Error states
- Success notifications
- Confirmation dialogs
- Responsive layouts

IMPORTANT

RealGrid must integrate visually with the
application design system.

Avoid a UI where RealGrid looks disconnected
from the rest of the application.

==================================================
4. DASHBOARD
==================================================

Create a professional dashboard.

Display:

- Total products
- Total customers
- Total orders
- Total employees
- Total revenue
- Low stock products
- Pending orders

Include:

- Revenue charts
- Sales trends
- Order status distribution
- Inventory statistics
- Recent transactions

Use realistic seeded data.

Charts can use Recharts.

Provide navigation from dashboard widgets
to relevant management screens.

==================================================
5. BUSINESS MODULES
==================================================

Create the following business modules.

Each module must demonstrate different
RealGrid capabilities.

------------------------------------------
MODULE 1: PRODUCT MANAGEMENT
------------------------------------------

Route:
/products

Purpose:
Learn fundamental RealGrid operations.

Data:
Products

Fields:

- id
- sku
- productName
- category
- brand
- price
- cost
- stockQuantity
- status
- active
- createdAt
- updatedAt

RealGrid Features:

- GridView
- LocalDataProvider
- Field definitions
- Column definitions
- Data types
- setFields
- setColumns
- setRows
- Column width
- Column visibility
- Column ordering
- Column resizing
- Column alignment
- Header configuration
- Footer configuration
- Sorting
- Filtering
- Searching
- Row selection
- Cell selection
- Checkbox selection
- StateBar
- CheckBar
- RowIndicator
- Pagination
- Cell formatting
- Boolean formatting
- Date formatting
- Number formatting
- Currency formatting

Business Actions:

- Add product
- Edit product
- Delete product
- Bulk delete
- Search products
- Filter products
- Export Excel

------------------------------------------
MODULE 2: INVENTORY MANAGEMENT
------------------------------------------

Route:
/inventory

Purpose:
Learn editing, validation, and state management.

Fields:

- inventoryId
- warehouseId
- productId
- productName
- quantity
- reservedQuantity
- availableQuantity
- reorderLevel
- location
- lastUpdated

RealGrid Features:

- Editable cells
- Read-only cells
- Text editors
- Number editors
- Dropdown editors
- Date editors
- Boolean editors
- Editor restrictions
- Cell validation
- Row validation
- Validation messages
- Row states
- Inserted rows
- Updated rows
- Deleted rows
- Commit
- Rollback
- Undo
- Redo
- Save changed rows
- Dirty state detection
- Conditional cell styling
- Dynamic cell styling

Business Actions:

- Edit stock
- Adjust inventory
- Bulk update
- Validate quantities
- Save changes
- Cancel changes

IMPORTANT:

Demonstrate the relationship between
DataProvider row states and backend persistence.

------------------------------------------
MODULE 3: SALES ORDER MANAGEMENT
------------------------------------------

Route:
/orders

Purpose:
Learn complex grid interactions.

Fields:

- orderId
- orderNumber
- customerName
- orderDate
- totalAmount
- discount
- tax
- finalAmount
- paymentStatus
- orderStatus

RealGrid Features:

- Column grouping
- Multi-level headers
- Column merging where supported
- Summary footer
- Group footer
- Custom formatting
- Conditional styling
- Row grouping
- Group summaries
- Expand groups
- Collapse groups
- Group indicators
- Group sorting
- Group filtering
- Group footers

Business Actions:

- Create order
- Edit order
- View order details
- Change order status
- Calculate totals
- Group orders by customer
- Group orders by status

------------------------------------------
MODULE 4: ORDER DETAILS
------------------------------------------

Route:
/orders/:id

Purpose:
Learn master-detail grid patterns.

Create two RealGrid instances:

MASTER GRID:
Orders

DETAIL GRID:
Order items

When selecting an order:

- Load related order items
- Update the detail grid
- Display order totals

Features:

- Master-detail relationship
- Multiple GridView instances
- Multiple DataProviders
- Selection synchronization
- Grid event handling
- Dynamic data loading
- Detail editing
- Summary calculations

------------------------------------------
MODULE 5: EMPLOYEE MANAGEMENT
------------------------------------------

Route:
/employees

Purpose:
Learn advanced column and cell rendering.

Fields:

- employeeId
- employeeCode
- fullName
- department
- position
- salary
- email
- phone
- hireDate
- employmentStatus
- performanceScore

Features:

- Custom cell styles
- Conditional styles
- Image rendering where supported
- Icon rendering
- Button-like cells
- Hyperlink cells
- Tooltip
- Dynamic columns
- Column visibility controls
- Column layout persistence
- Custom header
- Custom footer
- Frozen columns
- Fixed rows where supported

Business Actions:

- View employee
- Edit employee
- Filter department
- Sort salary
- Highlight performance

------------------------------------------
MODULE 6: FINANCIAL REPORTS
------------------------------------------

Route:
/finance

Purpose:
Learn aggregation and analytical grids.

Fields:

- transactionId
- transactionDate
- department
- category
- revenue
- expense
- profit
- tax
- netAmount

Features:

- Aggregation
- Sum
- Average
- Minimum
- Maximum
- Count
- Column footer calculations
- Group footer calculations
- Row grouping
- Multi-level grouping
- Sorting within groups
- Financial formatting
- Conditional highlighting
- Export reports

Business Actions:

- Filter date range
- Group by department
- Group by category
- Calculate totals
- Export financial report

------------------------------------------
MODULE 7: CUSTOMER MANAGEMENT
------------------------------------------

Route:
/customers

Purpose:
Learn filtering, searching, and navigation.

Fields:

- customerId
- customerCode
- customerName
- email
- phone
- country
- city
- customerType
- loyaltyLevel
- totalOrders
- totalSpent
- registeredAt

Features:

- Column filters
- Custom filtering
- Multi-column filtering
- Search
- Find
- Highlight search results
- Row navigation
- Keyboard navigation
- Selection handling
- Multi-row selection
- Context menu
- Clipboard copy
- Clipboard paste
- Export selected rows

------------------------------------------
MODULE 8: LARGE DATA GRID
------------------------------------------

Route:
/performance

Purpose:
Learn RealGrid performance optimization.

Data:
100,000+ records.

Features:

- Large dataset rendering
- Virtualized rendering
- Pagination
- Server-side pagination
- Server-side sorting
- Server-side filtering
- Lazy loading
- Incremental loading
- Efficient data updates
- Grid redraw optimization
- React rendering optimization
- Memory management
- Grid lifecycle management

IMPORTANT:

Do not assume that all server-side operations
are automatically handled by RealGrid.

Implement backend pagination, sorting,
and filtering explicitly where necessary.

Measure:

- Initial loading time
- Grid initialization time
- Data update time
- Number of rendered records
- API response time

Provide a performance comparison screen.

==================================================
6. REALGRID LEARNING CENTER
==================================================

Route:
/learn

This is the MOST IMPORTANT educational feature.

Create a structured RealGrid learning system.

Each topic must have:

1. Explanation
2. Working demo
3. Source code
4. Interactive controls
5. Expected behavior
6. Practical business example
7. Common mistakes
8. Exercises

Learning topics must be organized as follows.

------------------------------------------
LEVEL 1: FUNDAMENTALS
------------------------------------------

01. RealGrid Introduction
02. Installation and Configuration
03. License Configuration
04. GridView
05. LocalDataProvider
06. Grid Lifecycle
07. Fields
08. Columns
09. Data Types
10. setFields
11. setColumns
12. setRows
13. Grid Options
14. Grid Layout
15. Grid Dimensions

------------------------------------------
LEVEL 2: COLUMNS
------------------------------------------

16. Column Width
17. Column Visibility
18. Column Ordering
19. Column Resizing
20. Column Alignment
21. Column Styles
22. Column Headers
23. Column Footers
24. Column Groups
25. Multi-level Headers
26. Fixed Columns
27. Dynamic Columns
28. Column Layout Management
29. Column Fitting

------------------------------------------
LEVEL 3: ROWS
------------------------------------------

30. Row Selection
31. Row Indicators
32. Row Height
33. Row States
34. Row Insertion
35. Row Deletion
36. Row Updates
37. Row Grouping
38. Group Expansion
39. Group Collapse
40. Group Footers
41. Group Summaries
42. Row Filtering
43. Row Sorting
44. Row Movement

------------------------------------------
LEVEL 4: DATA FORMATTING
------------------------------------------

45. Text Formatting
46. Number Formatting
47. Currency Formatting
48. Date Formatting
49. DateTime Formatting
50. Boolean Formatting
51. Null Values
52. Display Values
53. Value Mapping
54. Conditional Formatting
55. Dynamic Styles
56. Cell Rendering

------------------------------------------
LEVEL 5: EDITING
------------------------------------------

57. Text Editor
58. Number Editor
59. Date Editor
60. Dropdown Editor
61. Boolean Editor
62. Editor Configuration
63. Editable Columns
64. Read-only Columns
65. Edit Events
66. Edit Commit
67. Validation
68. Validation Messages
69. Undo
70. Redo
71. Save Changes
72. Cancel Changes

------------------------------------------
LEVEL 6: SELECTION AND NAVIGATION
------------------------------------------

73. Cell Selection
74. Row Selection
75. Multi-row Selection
76. CheckBar
77. StateBar
78. Selection Events
79. Keyboard Navigation
80. Focus Management
81. Programmatic Navigation
82. Find and Search
83. Clipboard
84. Context Menu

------------------------------------------
LEVEL 7: FILTERING AND SORTING
------------------------------------------

85. Single Column Sorting
86. Multi-column Sorting
87. Column Filtering
88. Custom Filters
89. Programmatic Filtering
90. Filter Events
91. Search Conditions
92. Server-side Filtering
93. Server-side Sorting

------------------------------------------
LEVEL 8: GROUPING AND AGGREGATION
------------------------------------------

94. Row Grouping
95. Multi-level Grouping
96. Group Headers
97. Group Footers
98. Group Summaries
99. Expanded Adornments
100. Collapsed Adornments
101. Aggregation
102. Sum
103. Average
104. Count
105. Minimum
106. Maximum

------------------------------------------
LEVEL 9: EVENTS
------------------------------------------

107. Grid Initialization Events
108. Cell Click Events
109. Cell Double Click Events
110. Current Cell Change
111. Row Selection Change
112. Edit Start Events
113. Edit End Events
114. Edit Commit Events
115. Data Change Events
116. Row State Change Events
117. Sorting Events
118. Filtering Events
119. Grouping Events
120. Keyboard Events

------------------------------------------
LEVEL 10: ADVANCED
------------------------------------------

121. Master-Detail Grids
122. Multiple Grid Instances
123. Dynamic Column Configuration
124. Custom Renderers
125. Custom Editors
126. Custom Tooltips
127. Conditional Styles
128. Grid Layout Persistence
129. Excel Export
130. Excel Import
131. Clipboard Operations
132. Print
133. Large Dataset Optimization
134. Server-side Pagination
135. Async Data Loading
136. Grid Refresh Optimization
137. Memory Management
138. React Integration Patterns
139. Grid Lifecycle Cleanup
140. Error Handling

IMPORTANT:

This list is a starting curriculum, not a claim
that it exhausts every RealGrid API.

Compare it with the official RealGrid documentation.

Create a coverage matrix mapping:

- Documentation topic
- RealGrid API
- Learning lesson
- Working demo
- Business module
- Implementation status
- Verification status

Identify missing topics and add them to the curriculum.

Do not mark a feature complete without
a working implementation.

==================================================
7. INTERACTIVE REALGRID PLAYGROUND
==================================================

Route:
/playground

Create an interactive RealGrid playground.

Layout:

LEFT PANEL:
Configuration controls

CENTER:
Live RealGrid instance

RIGHT PANEL:
Code examples and explanations

Controls:

- Toggle sorting
- Toggle filtering
- Toggle editing
- Toggle CheckBar
- Toggle StateBar
- Toggle RowIndicator
- Change column width
- Change column visibility
- Change row grouping
- Expand all groups
- Collapse all groups
- Change boolean format
- Change date format
- Change number format
- Change column alignment
- Enable validation
- Enable selection mode
- Change row height
- Change grid theme

Whenever a setting changes:

1. Update RealGrid.
2. Show the result immediately.
3. Display the relevant code.
4. Explain what changed.

Include:

- Reset configuration
- Copy code
- Load sample configuration
- Save configuration locally

Use supported RealGrid APIs only.

==================================================
8. REALGRID COMPONENT ARCHITECTURE
==================================================

Create reusable RealGrid infrastructure.

Example:

src/realgrid/
  components/
    BaseRealGrid.jsx
    GridToolbar.jsx
    GridStatusBar.jsx
    GridLoadingOverlay.jsx

  hooks/
    useRealGrid.js
    useGridSelection.js
    useGridEditing.js
    useGridExport.js
    useGridEvents.js

  utils/
    gridHelpers.js
    gridFormatters.js
    gridValidators.js

  schemas/
    grid.schema.js

IMPORTANT:

Do not create an overly abstract wrapper
that hides RealGrid's native API.

Developers must still be able to access:

- GridView
- DataProvider
- Native events
- Native options
- Native methods

Use React refs to manage grid instances.

Initialize the grid inside an appropriate
React lifecycle hook.

Destroy the grid and provider during cleanup.

Prevent duplicate initialization.

Support React StrictMode.

Avoid unnecessary React re-renders.

Do not recreate the GridView every time
component props change.

Prefer updating the existing grid instance.

==================================================
9. BACKEND DESIGN
==================================================

Backend should be intentionally simple.

Use layered architecture:

controller/
service/
repository/
entity/
dto/
config/
exception/

Create REST APIs for:

Products
Inventory
Orders
Order Items
Customers
Employees
Financial Transactions
Warehouses
Departments
Categories

Standard APIs:

GET    /api/products
GET    /api/products/{id}
POST   /api/products
PUT    /api/products/{id}
DELETE /api/products/{id}

Implement equivalent APIs for other modules.

Support:

- Pagination
- Sorting
- Filtering
- Searching
- Basic validation
- Standard error responses
- Bulk update where needed

Example:

GET /api/products?page=0&size=50&sort=price,desc

GET /api/products?category=Electronics

GET /api/products?keyword=Samsung

GET /api/orders?status=COMPLETED

GET /api/transactions?from=2025-01-01&to=2025-12-31

Use Spring Data JPA.

Use DTOs instead of exposing entities directly.

Use Page<T> or an equivalent paginated response.

Return consistent API response structures.

Avoid unnecessary complexity.

No microservices.
No Kafka.
No Redis.
No authentication initially.
No complex security framework.

==================================================
10. H2 DATABASE AND SEED DATA
==================================================

Use H2 file-based persistence.

Example:

jdbc:h2:file:./data/realgridlab

Enable H2 Console for local development.

Configure automatic database initialization.

IMPORTANT:

The application must contain substantial
realistic sample data immediately after startup.

Do not require users to manually create data.

Create deterministic seed data.

Use realistic Vietnamese and international names.

Include realistic:

- Product names
- Customer names
- Employee names
- Departments
- Warehouses
- Order histories
- Financial transactions

MINIMUM SEED DATA:

Categories: 30
Brands: 100
Products: 10,000
Customers: 5,000
Employees: 1,000
Departments: 30
Warehouses: 20
Inventory records: 30,000
Orders: 50,000
Order items: 150,000
Financial transactions: 100,000

Performance dataset:

At least 100,000 records.

Total dataset should contain hundreds
of thousands of related records.

DATA REQUIREMENTS:

- Referential integrity
- Realistic dates
- Realistic prices
- Different order statuses
- Different inventory levels
- Null values for testing
- Duplicate values for grouping
- Boolean values
- DateTime values
- Numeric values
- Text values
- Edge cases for validation

SEEDING STRATEGY:

Implement a configurable DataSeeder.

Example:

app.seed.enabled=true
app.seed.profile=large

Profiles:

SMALL:
Fast startup, small dataset.

MEDIUM:
Realistic development dataset.

LARGE:
Full performance testing dataset.

Seeding must be idempotent.

Do not duplicate records on restart.

Use batch inserts for large datasets.

Avoid loading hundreds of thousands of JPA
entities into memory simultaneously.

Provide a command or configuration to
reset and regenerate demo data.

Document the seeding process.

==================================================
11. API INTEGRATION
==================================================

Use Axios for HTTP communication.

Create a centralized API client.

Support:

- Base URL configuration
- Request timeout
- Error handling
- Response normalization
- Query parameters

Use TanStack Query for:

- Server state
- Caching
- Loading states
- Error states
- Refetching
- Mutations
- Cache invalidation

Separate API data from RealGrid data.

Example flow:

Spring Boot API
    -> Axios
    -> TanStack Query
    -> Data transformation
    -> LocalDataProvider
    -> GridView

Do not unnecessarily recreate the grid
when new API data arrives.

==================================================
12. REALGRID DOCUMENTATION INSIDE APP
==================================================

Create an integrated learning experience.

Each RealGrid learning page must have tabs:

TAB 1: Demo

Display working RealGrid example.

TAB 2: Explanation

Explain:

- What the feature is
- Why it is useful
- When to use it
- How it works

TAB 3: Source Code

Show:

- Field definitions
- Column definitions
- Grid configuration
- Event handlers
- React integration

TAB 4: Exercises

Provide practical exercises.

Example:

Topic: Boolean Formatting

Exercise 1:
Display Y as true and N as false.

Exercise 2:
Reverse boolean format mapping.

Exercise 3:
Use a checkbox editor.

Exercise 4:
Handle null values.

TAB 5: Common Mistakes

Explain typical implementation mistakes.

IMPORTANT:

Learning content should be written in Vietnamese.

Technical terms and API names should remain
in English.

Code examples must be copyable.

==================================================
13. FEATURE COVERAGE TRACKER
==================================================

Create a dedicated page:

/coverage

Display a table with:

- Feature name
- Category
- Difficulty
- Documentation URL
- Demo route
- Implementation status
- Test status
- Learning status

Status values:

- Not Started
- In Progress
- Implemented
- Tested
- Verified

Include:

- Category filtering
- Search
- Progress indicators
- Completion percentage
- Missing feature report

This page must reflect actual implementation status.

Do not hardcode all features as completed.

==================================================
14. TESTING
==================================================

Frontend:

- Vitest
- React Testing Library
- Playwright

Backend:

- JUnit 5
- Spring Boot Test
- MockMvc

Test:

- API CRUD
- Pagination
- Filtering
- Sorting
- Validation
- Grid initialization
- Grid cleanup
- Data loading
- Editing workflows
- Save workflows
- Selection workflows
- Master-detail behavior

For RealGrid browser tests:

Use the real RealGrid runtime when possible.

Do not rely exclusively on mocked GridView
for integration tests.

==================================================
15. DOCUMENTATION
==================================================

Create:

README.md

docs/architecture/frontend.md
docs/architecture/backend.md
docs/architecture/database.md

docs/realgrid/fundamentals.md
docs/realgrid/fields-columns.md
docs/realgrid/data-provider.md
docs/realgrid/events.md
docs/realgrid/editing.md
docs/realgrid/grouping.md
docs/realgrid/performance.md

docs/learning/roadmap.md
docs/learning/exercises.md
docs/learning/coverage.md

Documentation should explain:

- How to run frontend
- How to run backend
- How to configure RealGrid
- How to configure H2
- How to seed data
- How to add a new grid
- How to add a new learning lesson
- How to add a new business module

Use Vietnamese for learning documentation.

==================================================
16. DEVELOPMENT PHASES
==================================================

Do not implement everything in one giant step.

Build incrementally.

PHASE 1: FOUNDATION

- Initialize frontend
- Initialize backend
- Configure H2
- Create database entities
- Create seed data
- Create API infrastructure
- Create enterprise UI layout
- Configure routing
- Integrate RealGrid
- Implement reusable grid lifecycle

PHASE 2: BASIC REALGRID

- Product Management
- Basic grid operations
- Fields
- Columns
- Data types
- Formatting
- Sorting
- Filtering
- Selection

PHASE 3: EDITING

- Inventory Management
- Editors
- Validation
- Row states
- Commit
- Undo
- Redo
- Save changes

PHASE 4: ADVANCED GRIDS

- Sales Orders
- Order Details
- Row grouping
- Group summaries
- Master-detail
- Advanced rendering

PHASE 5: ENTERPRISE FEATURES

- Employee Management
- Customer Management
- Financial Reports
- Advanced filtering
- Export and import
- Column layout management

PHASE 6: LEARNING CENTER

- Learning curriculum
- Interactive examples
- Code viewer
- Exercises
- Feature coverage tracker

PHASE 7: ADVANCED PLAYGROUND

- Interactive configuration
- Live code examples
- Advanced grid options
- Dynamic grid behavior

PHASE 8: PERFORMANCE

- Large dataset
- Server-side pagination
- Server-side filtering
- Server-side sorting
- Performance measurements
- Optimization

PHASE 9: QUALITY

- Tests
- Bug fixing
- UI polish
- Documentation
- Code cleanup

==================================================
17. IMPLEMENTATION RULES
==================================================

CRITICAL RULES:

1. Write real, runnable code.

2. Do not provide pseudo-code as implementation.

3. Do not leave TODO placeholders for core features.

4. Do not invent RealGrid APIs.

5. Follow official RealGrid documentation.

6. Keep the backend simple.

7. Prioritize frontend quality.

8. Use JavaScript ES modules throughout the frontend, including all examples. Use .jsx for files containing JSX and .js for other modules. Use the Vite react template and validate runtime data with Zod.

9. Use reusable components.

10. Follow React best practices.

11. Avoid memory leaks.

12. Properly destroy RealGrid instances.

13. Handle loading and error states.

14. Use realistic sample data.

15. Implement real CRUD operations.

16. Do not fake successful API operations.

17. Keep business logic out of presentation components.

18. Use consistent naming conventions.

19. Maintain a feature coverage checklist.

20. Ensure the application remains runnable
after every development phase.

21. Do not claim a feature is implemented
until it works.

22. Prefer simple, maintainable solutions
over unnecessary abstraction.

23. Explain important architectural decisions.

24. Use the official documentation to verify
RealGrid-specific behavior.

25. For features requiring a specific license
or edition, document the limitation.

==================================================
18. EXPECTED OUTPUT
==================================================

The final project must provide:

1. A professional enterprise React application.

2. A working Spring Boot REST API.

3. An H2 database with extensive seed data.

4. Multiple business management modules.

5. RealGrid integration across all major tables.

6. A comprehensive RealGrid Learning Center.

7. An interactive RealGrid Playground.

8. A feature coverage tracker.

9. Working CRUD operations.

10. Advanced grid demonstrations.

11. Performance testing capabilities.

12. Documentation and learning materials.

13. Automated tests.

14. Clear setup instructions.

==================================================
19. EXECUTION INSTRUCTIONS
==================================================

Start by:

STEP 1:
Analyze the requirements.

STEP 2:
Inspect the official RealGrid documentation
and determine the supported API surface.

STEP 3:
Create the implementation roadmap.

STEP 4:
Design the database schema.

STEP 5:
Design the frontend architecture.

STEP 6:
Implement Phase 1 completely.

STEP 7:
Run the backend and frontend.

STEP 8:
Verify the application works.

STEP 9:
Update documentation and coverage tracking.

STEP 10:
Continue incrementally through subsequent phases.

Do not skip testing.

Do not mark incomplete features as completed.

If execution is blocked by a missing license,
environment dependency, or unsupported API,
document the blocker and continue with
independent implementation work.

FINAL GOAL:

Build a production-style enterprise application
that enables developers to learn RealGrid2
systematically through real-world scenarios,
interactive demonstrations, and practical exercises.

The application should be suitable for:

- Learning RealGrid from beginner to advanced.
- Understanding enterprise React architecture.
- Practicing REST API integration.
- Exploring complex data grids.
- Learning RealGrid performance optimization.
- Studying reusable frontend component design.
~~~~
