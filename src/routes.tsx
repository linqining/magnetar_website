import { Suspense, lazy } from "react";
import { Navigate, RouteObject } from "react-router-dom";
import { Layout } from "./layout";
import Home from "./pages/Home";

const WhyMagnetar = lazy(() => import("./pages/WhyMagnetar"));
const Architecture = lazy(() => import("./pages/Architecture"));
const Benchmarks = lazy(() => import("./pages/Benchmarks"));
const Verifier = lazy(() => import("./pages/Verifier"));
const Applications = lazy(() => import("./pages/Applications"));
const Developers = lazy(() => import("./pages/Developers"));
const DocPage = lazy(() => import("./pages/DocPage"));
const Roadmap = lazy(() => import("./pages/Roadmap"));
const Contact = lazy(() => import("./pages/Contact"));

const fallback = <div className="min-h-[70vh]" />;

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      {
        path: "/why-magnetar",
        element: (
          <Suspense fallback={fallback}>
            <WhyMagnetar />
          </Suspense>
        ),
      },
      {
        path: "/architecture",
        element: (
          <Suspense fallback={fallback}>
            <Architecture />
          </Suspense>
        ),
      },
      {
        path: "/benchmarks",
        element: (
          <Suspense fallback={fallback}>
            <Benchmarks />
          </Suspense>
        ),
      },
      {
        path: "/verifier",
        element: (
          <Suspense fallback={fallback}>
            <Verifier />
          </Suspense>
        ),
      },
      {
        path: "/applications",
        element: (
          <Suspense fallback={fallback}>
            <Applications />
          </Suspense>
        ),
      },
      {
        path: "/developers",
        element: (
          <Suspense fallback={fallback}>
            <Developers />
          </Suspense>
        ),
      },
      { path: "/docs", element: <Navigate to="/docs/architecture" replace /> },
      {
        path: "/docs/:slug",
        element: (
          <Suspense fallback={fallback}>
            <DocPage />
          </Suspense>
        ),
      },
      {
        path: "/roadmap",
        element: (
          <Suspense fallback={fallback}>
            <Roadmap />
          </Suspense>
        ),
      },
      {
        path: "/contact",
        element: (
          <Suspense fallback={fallback}>
            <Contact />
          </Suspense>
        ),
      },
      { path: "*", element: <Home /> },
    ],
  },
];
