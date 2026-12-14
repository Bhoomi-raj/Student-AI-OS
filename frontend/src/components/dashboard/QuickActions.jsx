
import { Zap } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import QuickActionCard from "./QuickActionCard";

import { quickActions } from "../../constants/quickActions";

function QuickActions() {
  return (
    <Card>

      <SectionHeader
        title="Quick Actions"
        subtitle="Access your most-used tools instantly"
        icon={Zap}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {quickActions.map((action) => (
          <QuickActionCard
            key={action.id}
            {...action}
          />
        ))}

      </div>

    </Card>
  );
}

export default QuickActions;
