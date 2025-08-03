"use client";

import axios from "axios";

import { TabPanel, TabView } from "primereact/tabview";
import { useCallback, useEffect, useState } from "react";
import { ApiEndpoints, NewsModules } from "@/utilities/constants";
import {
  apiBaseUrl,
  getClientID,
  getStandardApiHeaders,
  trimInnerSpace,
} from "@/utilities/global";

export default function News() {
  // Business Logic
  const [state, setState] = useState({
    activeModule: NewsModules.hotStocks,
    activeModuleId: 0,
    api: [],
  });

  const [isLoading, setIsLoading] = useState(false);

  const getNews = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.allNews,
        {},
        {
          headers: getStandardApiHeaders(),
          params: {
            ClientID: getClientID(),
            Section: trimInnerSpace(state.activeModule),
          },
        }
      );

      if (response.status === 200 && response.data.length) {
        setState((s) => ({ ...s, api: response.data }));
      } else {
        setState((s) => ({ ...s, api: [] }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [state.activeModule]);

  const setSelectedModule = useCallback((id) => {
    const getActiveModule = () => {
      switch (id) {
        case 0:
          return NewsModules.hotStocks;
        case 1:
          return NewsModules.openingBell;
        case 2:
          return NewsModules.closingBell;
        case 3:
          return NewsModules.corporateNews;
        case 4:
          return NewsModules.economy;
        case 5:
          return NewsModules.globalMarkets;
        case 6:
          return NewsModules.derivatives;
        case 7:
          return NewsModules.commodity;
      }
    };
    setState((s) => ({
      ...s,
      activeModule: getActiveModule(),
      activeModuleId: id,
    }));
  }, []);

  // UI Components

  const uiSelectedModule = useCallback(() => {
    return state.api.map((m, i) => {
      return <div key={i}>{m.Heading}</div>;
    });
  }, [state.api]);

  const uiTabs = useCallback(() => {
    return Object.entries(NewsModules).map(([_, value]) => (
      <TabPanel key={value} header={value}>
        <div className="flex flex-col space-y-2 w-full">
          {uiSelectedModule()}
        </div>
      </TabPanel>
    ));
  }, [state.api]);

  // Hooks
  useEffect(() => {
    getNews();
  }, [state.activeModule]);

  // Main UI
  return (
    <div className="flex flex-col h-screen w-full bg-white overflow-y-hidden">
      <TabView
        activeIndex={state.activeModuleId}
        className="w-full grow"
        scrollable
        onTabChange={(e) => setSelectedModule(e.index)}
      >
        {uiTabs()}
      </TabView>
    </div>
  );
}
