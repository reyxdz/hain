import { HainLogo } from "@/components/hain-logo";
import { ScanPrompt } from "@/components/scan-prompt";
import { marcellus } from "./fonts";

export default function HomePage() {
  return (
    <div className={`${marcellus.variable} [--logo:#fff]`}>
      <ScanPrompt title="Scan to order" logo={<HainLogo className="mb-6 text-4xl" />} />
    </div>
  );
}
