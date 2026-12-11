import { Database } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import { EmptyState } from "../components/common/StateViews";

function Datasets() {
  return (
    <div className="space-y-6 p-6 lg:p-8">
      <PageHeader
        title="Datasets"
        description="Explore products and inventory across Division, Category, Subcategory, Segment and SKU."
      />

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <EmptyState
          icon={Database}
          title="Dataset explorer not connected yet"
          description="This page needs read-only product and inventory endpoints from the backend. No data is shown until they are available."
        />
      </div>
    </div>
  );
}

export default Datasets;
