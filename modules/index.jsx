"use client";

import dynamic from "next/dynamic";

import { useCallback, useEffect, useState } from "react";
import { MainModules } from "@/utilities/constants";
import { TabView, TabPanel } from "primereact/tabview";
import eventEmitter from "@/utilities/eventEmitter";

const DynamicDashboard = dynamic(() => import("@/modules/dashboard/index"), {
  ssr: false,
});
const DynamicScripDetails = dynamic(() => import("@/modules/ScripDetails"), {
  ssr: false,
});
const DynamicTrades = dynamic(() => import("@/modules/Trades"), { ssr: false });
const DynamicPortfolio = dynamic(() => import("@/modules/Portfolio"), {
  ssr: false,
});
const DynamicDiscover = dynamic(() => import("@/modules/Discover"), {
  ssr: false,
});

export default function PrimaryModules() {
  const [state, setState] = useState({
    activeModuleId: MainModules.dashboard.id,
  });

  const setSelectedModule = useCallback((id) => {
    setState((s) => ({ ...s, activeModuleId: id }));
  }, []);

  const openScripDetails = useCallback((value) => {
    if (value === 1) {
      setSelectedModule(MainModules.scripDetails.id);
      // eventEmitter.emit("openScripDetails", 0);
    }
  }, []);

  const uiSelectedModule = useCallback(() => {
    switch (state.activeModuleId) {
      case MainModules.dashboard.id:
        return <DynamicDashboard />;
      case MainModules.scripDetails.id:
        return <DynamicScripDetails />;
      case MainModules.trades.id:
        return <DynamicTrades />;
      case MainModules.discover.id:
        return <DynamicDiscover props={{}} />;
    }
  }, [state.activeModuleId]);

  const uiTabs = useCallback(() => {
    return Object.entries(MainModules).map(([_, value]) => (
      <TabPanel key={value.id} header={value.label}>
        {uiSelectedModule()}
      </TabPanel>
    ));
  }, [state.activeModuleId]);

  useEffect(() => {
    eventEmitter.subscribe("openScripDetails", openScripDetails);
  }, []);

  return (
    <div className="flex flex-col h-screen w-full bg-white">
      <TabView
        activeIndex={state.activeModuleId}
        className="w-full grow"
        onTabChange={(e) => setSelectedModule(e.index)}
      >
        {uiTabs()}
      </TabView>
    </div>
  );
}
