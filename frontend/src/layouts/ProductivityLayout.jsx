
import { Outlet } from "react-router-dom";

import {
  ProductivityProvider,
} from "../context/ProductivityContext";

import useProductivity from "../hooks/useProductivity";

import ProductivityHeader from "../components/productivity/ProductivityHeader";
import ProductivityTabs from "../components/productivity/ProductivityTabs";

import Skeleton from "../components/ui/Skeleton";
import ErrorState from "../components/ui/ErrorState";

function ProductivityContent() {
  const {
    data,
    loading,
    error,
    retry,
  } = useProductivity();

  return (
    <div className="space-y-6 min-w-0">

      <ProductivityHeader />

      <ProductivityTabs />

      {loading ? (

        <div className="space-y-4">

          <Skeleton className="h-40 rounded-xl" />

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton
                key={index}
                className="h-28 rounded-xl"
              />
            ))}

          </div>

          <Skeleton className="h-64 rounded-xl" />

        </div>

      ) : error || !data ? (

        <ErrorState
          title="Unable to load productivity data"
          message={error || "No data available"}
          onRetry={retry}
        />

      ) : (

        <Outlet />

      )}

    </div>
  );
}

function ProductivityLayout() {
  return (
    <ProductivityProvider>
      <ProductivityContent />
    </ProductivityProvider>
  );
}

export default ProductivityLayout;
