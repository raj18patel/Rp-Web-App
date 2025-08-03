import Funds from "@/modules/dashboard/Funds";
import Holdings from "@/modules/dashboard/Holdings";
import News from "@/modules/dashboard/News";
import Discover from "@/modules/Discover";

import {
  MainModules,
  NewsModules,
  TRADES_MODULES,
} from "@/utilities/constants";

export default function Dashboard() {
  return (
    <div className="grid grid-cols-2 w-full gap-10 h-full">
      <Holdings />
      <Funds />
      <Discover props={{ source: MainModules.dashboard.label }} />
      <News props={{ source: NewsModules.hotStocks.label }} />
    </div>
  );
}
