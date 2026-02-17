import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { getToken } from "./api/client";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { SiteDetail } from "./pages/SiteDetail";
import { Editor } from "./pages/editor";
import { AIWizard } from "./pages/AIWizard/AIWizard";
import { CloneWizard } from "./pages/CloneWizard";
import { TemplateGallery } from "./pages/TemplateGallery";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = getToken();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sites/:siteId"
        element={
          <ProtectedRoute>
            <SiteDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/editor/:pageId"
        element={
          <ProtectedRoute>
            <Editor />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai-wizard"
        element={
          <ProtectedRoute>
            <AIWizard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/clone-wizard"
        element={
          <ProtectedRoute>
            <CloneWizard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/templates"
        element={
          <ProtectedRoute>
            <TemplateGallery />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
