import ToolShell from "@/app/components/ToolShell";
import { getTool } from "@/app/data/tools";
import { toolMetadata } from "@/app/utils/seo";
import Tool from "./ImageResizerCropper";

const tool = getTool("image", "resizer-cropper");

export const metadata = toolMetadata(tool);

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <Tool />
    </ToolShell>
  );
}
