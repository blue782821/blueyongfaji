import "./prototype.css";
import { Switcher } from "./Switcher";
import { VariantA } from "./VariantA";
import { VariantB } from "./VariantB";
import { VariantC } from "./VariantC";

// PROTOTYPE：首頁的三個版本，放在現有的 / 上，用 ?variant=A|B|C 切換。選定後重寫進 page.tsx，這個資料夾不進 main。
export function PrototypeHome() {
  return (
    <div className="proto">
      <div data-v="A"><VariantA /></div>
      <div data-v="B"><VariantB /></div>
      <div data-v="C"><VariantC /></div>
      <Switcher />
    </div>
  );
}
