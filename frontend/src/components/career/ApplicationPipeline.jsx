
import { ChartColumn } from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

import {
  applicationStatusColors,
} from "../../constants/applicationOptions";

function ApplicationPipeline({ pipeline = [] }) {
  return (
    <Card>

      <SectionHeader
        title="Application Pipeline"
        subtitle="Distribution of applications by current status"
        icon={ChartColumn}
      />

      <div className="h-72 mt-5">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart data={pipeline}>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />

            <XAxis
              dataKey="label"
              fontSize={11}
              axisLine={false}
              tickLine={false}
              interval={0}
              angle={-25}
              textAnchor="end"
              height={60}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip />

            <Bar
              dataKey="count"
              name="Applications"
              radius={[6, 6, 0, 0]}
              maxBarSize={45}
            >
              {pipeline.map((item) => (
                <Cell
                  key={item.status}
                  fill={
                    applicationStatusColors[item.status]
                  }
                />
              ))}
            </Bar>

          </BarChart>

        </ResponsiveContainer>

      </div>

    </Card>
  );
}

export default ApplicationPipeline;
