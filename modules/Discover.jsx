"use client";

import axios from "axios";
import eventEmitter from "@/utilities/eventEmitter";

import { TabPanel, TabView } from "primereact/tabview";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ApiEndpoints,
  ExchangeIds,
  Exchanges,
  MainModules,
  MarketMoversModules,
} from "@/utilities/constants";
import {
  apiBaseUrl,
  getChangeInPercentage,
  getChangeInRupees,
  getClientID,
  getDecimalByExchange,
  getHeadersByView,
  getStandardApiHeaders,
  INSTRUMENTS,
  Storages,
  thousandSeparator,
} from "@/utilities/global";

export default function Discover({ props }) {
  // Business Logic
  const [state, setState] = useState({
    activeModuleId: MarketMoversModules.topGainers.id,
    api: [],
  });

  const [isLoading, setIsLoading] = useState(false);

  const isSourceDashboard = useMemo(() => {
    return "source" in props && props.source === MainModules.dashboard.label;
  }, [props]);

  // Functions
  const getRevisedHeaders = useCallback(
    (header) => {
      switch (true) {
        case state.activeModuleId != MarketMoversModules.topGainers.id &&
          state.activeModuleId != MarketMoversModules.ActiveByVolume.id &&
          header == "Volume":
          return "Value";
        case state.activeModuleId == MarketMoversModules.High52w.id &&
          header == "Change (₹)":
          return "52w High (₹)";
        case state.activeModuleId == MarketMoversModules.Low52w.id &&
          header == "Change (₹)":
          return "52w Low (₹)";
        default:
          return header;
      }
    },
    [state.activeModuleId]
  );

  const getToppers = useCallback(async () => {
    try {
      setIsLoading(true);

      const parameters = {
        client: getClientID(),
        exchange: ExchangeIds.NseCm,
        index: state.activeModuleId,
        instrument: INSTRUMENTS.equities,
        type: state.activeModuleId,
      };
      console.log(state);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.toppers,
        parameters,
        { headers: getStandardApiHeaders(), timeout: 60000 }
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
  }, [state.activeModuleId]);

  const getVolume = useCallback(
    (instruments) => {
      if (
        state.activeModuleId != MarketMoversModules.topGainers.id &&
        state.activeModuleId != MarketMoversModules.ActiveByVolume.id
      ) {
        const calculatedVolume = Math.trunc(
          (instruments?.volume * instruments?.atp) / 100000
        );
        return thousandSeparator(calculatedVolume);
      }

      return thousandSeparator(instruments?.volume);
    },
    [state.activeModuleId]
  );

  const setSelectedModule = useCallback((id) => {
    setState((s) => ({ ...s, activeModuleId: id }));
  }, []);

  // UI Components
  const uiHeaders = useCallback(() => {
    return getHeadersByView(state.activeModuleId).map((m, i) => {
      const textStyle = "font-bold-12 black-text";
      const headerStyle =
        m == "Symbol"
          ? "w-1/5 pl-2.5 justify-start items-center"
          : "w-1/5 justify-center";
      const wrapper = `flex py-2.5 ${headerStyle} items-center text-center ${textStyle} responsive-labels-14`;

      return (
        <span className={wrapper} onClick={() => setSort(i)} key={i}>
          <span className={`select-none`}>{getRevisedHeaders(m)}</span>
        </span>
      );
    });
  }, [state.activeModuleId]);

  const uiSelectedModule = useCallback(() => {
    return (
      <div className="flex flex-col space-y-2 w-full ">
        <div className="flex w-full">{uiHeaders()}</div>
        <div className="overflow-y-scroll">
          {state.api.map((m, i) => {
            const exchange = Exchanges[m.exchange];
            const tokenId = `${exchange}${m.token}`;

            const strikePrice = m.strike_price;

            const strikePriceOrOptionType =
              strikePrice > 0 &&
              `${Number(strikePrice).toFixed(getDecimalByExchange(exchange))} ${
                m.optionType
              }`;

            const object = `${exchange},${m.token},${m.symbol},true`;

            const cursor = !isSourceDashboard
              ? "cursor-pointer"
              : "cursor-default";
            const wrapper = `flex justify-center items-center text-center ${cursor} data-rows font-regular-14 black-text bottom-border `;

            const commonClass = `flex w-full justify-center items-center font-regular-14 responsive-labels-2`;

            return (
              <div className={wrapper} key={i}>
                <div className="flex w-full justify-center items-center ">
                  {uiSymbolAndDetails(
                    exchange,
                    m.token,
                    m,
                    strikePriceOrOptionType
                  )}
                  <div className="flex w-3/5 justify-center items-center">
                    <div className="flex w-full justify-center items-center responsive-labels-2">
                      {m.ltp}
                    </div>
                    <div className={commonClass}>
                      {getChangeInRupees(exchange, m.ltp, m.close)}
                    </div>

                    <div className={commonClass}>
                      {getChangeInPercentage(m.ltp, m.close)}%
                    </div>
                  </div>
                  <div
                    className="w-1/5 responsive-labels-2"
                    onClick={() => goToScripDetails(object)}
                  >
                    {getVolume(m)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }, [state.api, state.activeModuleId]);

  const uiSymbolAndDetails = useCallback(
    (exchange, token, scrip, showStrikePriceOrOptionType) => {
      console.log(scrip);

      return (
        <div
          className="flex flex-col w-1/5 px-2 py-1 break-words text-left responsive-labels-2 right-border"
          onClick={() => {
            Storages.Cookie.set("NewScripTokenId", exchange + token);
            eventEmitter.emit("openScripDetails", 1);
          }}
        >
          <span>{scrip.symbol}</span>
          <div className="font-regular-10 gray-text">
            <span>
              {exchange} {scrip.series} {showStrikePriceOrOptionType}
            </span>
          </div>
        </div>
      );
    },
    []
  );

  const uiTabs = useCallback(() => {
    return Object.entries(MarketMoversModules)
      .filter(([_, value]) => {
        if (!isSourceDashboard) return true;
        // console.log(value);

        return (
          value.label === MarketMoversModules.topGainers.label ||
          value.label === MarketMoversModules.topLosers.label
        );
      })
      .map(([_, value]) => (
        <TabPanel key={value.id} header={value.label} scrollable>
          {uiSelectedModule()}
        </TabPanel>
      ));
  }, [state.api, state.activeModuleId]);

  // Hooks
  useEffect(() => {
    getToppers();
  }, [state.activeModuleId]);

  // Main UI
  return (
    <div className="flex flex-col w-full bg-white ">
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
