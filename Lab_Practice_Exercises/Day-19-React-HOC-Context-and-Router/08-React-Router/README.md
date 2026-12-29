# Exercise 08: React Router (Protected, Nested & Dynamic Routes)

## 1. Exercise Title
**08 - React Router v6: ProtectedRoute, Nested Dashboard Routing, Dynamic Params, NavLink & 404**

## 2. Objective
Build a multi-view academic portal using `react-router-dom` v6 featuring public pages, dynamic route parameters (`/students/:id`, `/courses/:courseId`), authentication-guarded protected routes (`/dashboard`), nested child routes rendered via `<Outlet />`, active `NavLink` highlighting, and a catch-all 404 NotFound page.

## 3. Concepts Covered
- **`BrowserRouter`, `Routes`, `Route`, `Navigate`, `Outlet`**
- **Active navigation** with `NavLink` and `.active` styling
- **Dynamic routing** with `useParams()` (`/students/:id`, `/courses/:courseId`)
- **Protected routing** with `AuthContext` + `ProtectedRoute` redirecting unauthenticated users to `/login` and preserving return path via `location.state.from`
- **Nested routing** (`/dashboard/profile`, `/dashboard/enrolled-courses`, `/dashboard/marks`)
- **Wildcard 404 route** (`path="*"`)

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | React 18, `react-router-dom` v6.28, and Vite 6 setup (port `5180`). |
| `vite.config.js` / `index.html` | Vite configuration and host HTML page. |
| `src/main.jsx` | Wraps `<App />` in `<BrowserRouter>` and `<AuthProvider>`. |
| `src/index.css` / `src/App.css` | Styling for navbar, active links, hero, cards, dashboard subnav, forms, and tables. |
| `src/data/portalData.js` | Sample students, courses, and semester marks datasets. |
| `src/context/AuthContext.jsx` | Manages login/logout user session. |
| `src/components/ProtectedRoute.jsx` | Redirects unauthenticated visitors to `/login`. |
| `src/components/Navbar.jsx` | Persistent top bar with active `NavLink` styling and Login/Logout control. |
| `src/pages/Home.jsx` | Landing overview page with quick navigation links. |
| `src/pages/Students.jsx` & `StudentDetail.jsx` | Student directory and dynamic `/students/:id` view. |
| `src/pages/Courses.jsx` & `CourseDetail.jsx` | Course catalog and dynamic `/courses/:courseId` view. |
| `src/pages/About.jsx` | Route reference table. |
| `src/pages/Login.jsx` | Sign-in form redirecting back to the originally requested protected route. |
| `src/pages/Dashboard.jsx` | Protected layout containing nested sidebar navigation and `<Outlet />`. |
| `src/pages/DashboardProfile.jsx` | Nested `/dashboard/profile` view. |
| `src/pages/DashboardEnrolledCourses.jsx` | Nested `/dashboard/enrolled-courses` view. |
| `src/pages/DashboardMarks.jsx` | Nested `/dashboard/marks` view. |
| `src/pages/NotFound.jsx` | Wildcard 404 page showing the unmatched path. |
| `src/App.jsx` | Full route configuration tree. |

## 5. Setup Instructions
```powershell
cd Day-19-React-HOC-Context-and-Router/08-React-Router
npm install
```

## 6. Execution Instructions
- **Development server:** `npm run dev` (opens `http://localhost:5180`)
- **Production build:** `npm run build`
- **Preview build:** `npm run preview`

## 7. Expected Output
- Active navbar link highlights in blue as you navigate between routes.
- Clicking **Dashboard** while logged out automatically redirects to `/login`; signing in redirects to `/dashboard/profile`.
- Switching between Profile, Enrolled Courses, and Marks swaps only the `<Outlet />` content.
- Visiting `/students/2` or `/courses/CS301` renders dynamic detail pages.
- Visiting `/does-not-exist` displays the styled **404 Page Not Found** view.

## 8. Actual Verification Results
- **File creation & review:** All route pages, contexts, guards, styles, config files, and README were created completely with zero TODOs or placeholders.
- **Build/dev server status:** **Not executed in this environment** due to offline sandbox (no internet for `npm install`). Verify locally with `npm install && npm run dev`.

## 9. Screenshot Instructions
1. Capture `/dashboard/marks` after logging in (showing active `Dashboard` nav link and nested `Marks & Grades` link).
2. Capture `/students/1` and `/non-existent-path` (404 page).
