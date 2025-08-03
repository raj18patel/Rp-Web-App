"use client";

import axios from "axios";

import { TabPanel, TabView } from "primereact/tabview";
import { useCallback, useEffect, useState } from "react";
import { ApiEndpoints, TRADES_MODULES } from "@/utilities/constants";

import { ProgressSpinner } from "primereact/progressspinner";

import { Badge } from "primereact/badge";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";

import {
  apiBaseUrl,
  getClientID,
  getStandardApiHeaders,
  trimInnerSpace,
} from "@/utilities/global";

export default function Trades() {
  // Business Logic
  const [state, setState] = useState({
    activeModule: TRADES_MODULES.all,
    activeModuleId: 2,
    api: [],
    counts: {
      0: 0,
      1: 0,
      2: 0,
      3: 0,
    },
  });

  const [isLoading, setIsLoading] = useState(false);

  const columns = [
    { field: "symbol", header: "Symbol" },
    { field: "price", header: "Price" },
    { field: "qty_remaining", header: "Quantity" },
    { field: "product", header: "Product" },
    { field: "side", header: "Type" },
    { field: "status", header: "Status" },
    { field: "entry_at", header: "Date" },
    { field: "entry_at", header: "Time" },
  ];

  useEffect(() => {
    (data) => setProducts(data);
  }, []);

  const renderSpinner = useCallback(() => {
    return (
      <ProgressSpinner
        style={{ width: "15px", height: "15px" }}
        strokeWidth="4"
        fill="var(--surface-ground)"
        animationDuration="1s"
      />
    );
  }, []);

  const getAllOrders = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.allOrders,
        {},
        {
          headers: getStandardApiHeaders(),
          params: {
            ClientID: getClientID(),
          },
        }
      );

      if (response.status === 200 && response.data.length) {
        setState((s) => ({
          ...s,
          api: response.data,
          counts: { ...s.counts, 2: response.data.length },
        }));
      } else {
        setState((s) => ({
          ...s,
          api: [],
        }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [state.activeModule]);

  const getCompletedOrders = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.completedOrders,
        {},
        {
          headers: getStandardApiHeaders(),
          params: {
            ClientID: getClientID(),
          },
        }
      );

      if (response.status === 200 && response.data.length) {
        setState((s) => ({
          ...s,
          api: response.data,
          counts: { ...s.counts, 1: response.data.length },
        }));
        console.log(state);
      } else {
        setState((s) => ({
          ...s,
          api: [],
        }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [state.activeModule]);

  const getPendingOrders = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.pendingOrders,
        {},
        {
          headers: getStandardApiHeaders(),
          params: {
            ClientID: getClientID(),
          },
        }
      );

      if (response.status === 200 && response.data.length) {
        setState((s) => ({
          ...s,
          api: response.data,
          counts: { ...s.counts, 0: response.data.length },
        }));
        console.log(state);
      } else {
        setState((s) => ({
          ...s,
          api: [],
        }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [state.activeModule]);

  const getTradeBook = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.tradebook,
        {},
        {
          headers: getStandardApiHeaders(),
          params: {
            ClientID: getClientID(),
          },
        }
      );

      if (response.status === 200 && response.data.length) {
        setState((s) => ({
          ...s,
          api: response.data,
          counts: { ...s.counts, 3: response.data.length },
        }));
      } else {
        setState((s) => ({
          ...s,
          api: [],
        }));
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
          return TRADES_MODULES.open;
        case 1:
          return TRADES_MODULES.close;
        case 2:
          return TRADES_MODULES.all;
        case 3:
          return TRADES_MODULES.trades;
      }
    };
    setState((s) => ({
      ...s,
      activeModule: getActiveModule(),
      activeModuleId: id,
    }));
  }, []);

  const uiTabs = useCallback(() => {
    let index = 0;
    return Object.entries(TRADES_MODULES).map(([_, value]) => (
      <TabPanel
        key={value}
        header={
          <div className="flex items-center space-x-2">
            <span>{value}</span>
            <Badge value={state.counts[index]} size="large" />
          </div>
        }
      >
        {index++}
        <div className="flex flex-col space-y-2 w-full">
          <DataTable value={state.api} tableStyle={{ minWidth: "50rem" }}>
            {columns.map((col, i) => (
              <Column key={col.field} field={col.field} header={col.header} />
            ))}
          </DataTable>
          {/* ;{uiSelectedModule()} */}
        </div>
      </TabPanel>
    ));
  }, [state.api]);

  // Hooks
  useEffect(() => {
    if (state.activeModuleId == 2) {
      <span className="font-medium-20 black-text responsive-labels-9">
        <span>&#x20B9; {isLoading ? renderSpinner() : getAllOrders()}</span>
      </span>;
    } else if (state.activeModuleId == 0) {
      getPendingOrders();
    } else if (state.activeModuleId == 3) {
      getTradeBook();
    } else {
      getCompletedOrders();
    }
  }, [state.activeModuleId]);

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
