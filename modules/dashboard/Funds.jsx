"use client";

import axios from "axios";

import { useEffect, useState } from "react";
import { useCallback } from "react";
import { ApiEndpoints } from "@/utilities/constants";
import { ProgressSpinner } from "primereact/progressspinner";
import {
  apiBaseUrl,
  getClientID,
  getStandardApiHeaders,
} from "@/utilities/global";

export default function Funds() {
  const [state, setState] = useState({
    availableMargin: 0,
    usedMargin: 0,
  });

  const [isLoading, setIsLoading] = useState(false);

  const getFunds = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.exposures,
        {},
        {
          headers: getStandardApiHeaders(),
          params: {
            ClientID: getClientID(),
          },
        }
      );

      if (response.status === 200) {
        if (Array.isArray(response.data) && response.data.length) {
          setState({
            availableMargin:
              response.data?.at(0)?.margin_limit -
              response.data?.at(0)?.margin_exposure,
            usedMargin: response.data?.at(0)?.margin_exposure,
          });
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const uiAvailableMarginValue = useCallback(() => {
    if (!isLoading) return <span>&#8377; {state.availableMargin}</span>;

    return (
      <span className="mt-1">
        <ProgressSpinner
          style={{ width: "15px", height: "15px" }}
          strokeWidth="4"
          fill="var(--surface-ground)"
          animationDuration="1s"
        />
      </span>
    );
  }, [isLoading, state.availableMargin]);

  const uiAvailableMargin = useCallback(() => {
    return (
      <div className="flex flex-col w-1/2">
        <span className="uppercase font-regular-12 gray-text responsive-labels-8">
          Available Margin
        </span>
        <span className="h-[30px] font-medium-20 black-text responsive-labels-9">
          {uiAvailableMarginValue()}
        </span>
      </div>
    );
  }, [isLoading, state.availableMargin]);

  const uiUsedMarginValue = useCallback(() => {
    if (isLoading) {
      return (
        <span className="mt-1">
          <ProgressSpinner
            style={{ width: "15px", height: "15px" }}
            strokeWidth="4"
            fill="var(--surface-ground)"
            animationDuration="1s"
          />
        </span>
      );
    } else {
      return <span>&#8377; {state.usedMargin}</span>;
    }
  }, [isLoading, state.usedMargin]);

  const uiUsedMargin = useCallback(() => {
    return (
      <div className="flex flex-col w-1/2 items-end">
        <span className="uppercase font-regular-12 gray-text responsive-labels-8">
          Used Margin
        </span>
        <span className="h-[30px] font-medium-20 black-text responsive-labels-9">
          {uiUsedMarginValue()}
        </span>
      </div>
    );
  }, [isLoading, state.usedMargin]);

  useEffect(() => {
    getFunds();
  }, []);

  return (
    <div className="flex flex-col w-full p-3.5 space-y-3.5 rounded border border-gray-300 shadow bg-gray-100">
      <div className="flex w-full justify-between items-center">
        <div className="flex space-x-2.5 justify-start responsive-item-center">
          <span className="font-medium black-text responsive-labels-7 test-2xl">
            Funds
          </span>
        </div>
      </div>
      <div className="flex w-full justify-between items-center">
        {uiAvailableMargin()}
        <div className="w-px h-[40px] right-border" />
        {uiUsedMargin()}
      </div>
    </div>
  );
}
