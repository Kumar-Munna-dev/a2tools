import ToolShell from "@/app/components/ToolShell";
import { getTool } from "@/app/data/tools";
import { toolMetadata } from "@/app/utils/seo";
import Tool from "./PercentageCalculator";

const tool = getTool("calculator", "percentage-calculator");

export const metadata = toolMetadata(tool);

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <Tool />
    </ToolShell>
  );
}
