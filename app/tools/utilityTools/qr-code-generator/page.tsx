import ToolShell from "@/app/components/ToolShell";
import { getTool } from "@/app/data/tools";
import { toolMetadata } from "@/app/utils/seo";
import Tool from "./QRCodeGenerator";

const tool = getTool("utility", "qr-code-generator");

export const metadata = toolMetadata(tool);

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <Tool />
    </ToolShell>
  );
}
