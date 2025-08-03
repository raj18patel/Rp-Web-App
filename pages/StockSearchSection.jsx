"use client";

import axios from "axios";
import "tippy.js/dist/tippy.css";

import { Button } from "primereact/button";
import { useEffect, useState } from "react";
import { ApiEndpoints, Exchanges } from "./../utilities/constants";
import { getClientID, getStandardApiHeaders } from "./../utilities/global";
import { TabMenu } from "primereact/tabmenu";
import Watchlistt from "@/pages/watchlist";

export default function StockSearchSection() {
  const [search, setSearch] = useState("");
  const [stocks, setStocks] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [selectedWatchlist, setSelectedWatchlist] = useState({});
  const [genre, setGenre] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [options, setOptions] = useState([]);
  const [arr, setArr] = useState([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const [isPvLoading, setIsPvLoading] = useState(false);
  const [isAddScripLoading, setIsAddScripLoading] = useState(false);

  let apiBaseUrl = "https://mmapi.saral-info.com:26001/MoneyMakerApi/v1/";

  async function addScripToWatchlist(obj) {
    try {
      console.log(obj);

      setIsAddScripLoading(true);

      const scrips = selectedWatchlist?.scrips?.map(
        (m) => `${Exchanges[m.exchange]}${m.token}`
      );

      scrips.push(`${Exchanges[obj.exchange]}${obj.token}`);

      const body = {
        client_id: getClientID(),
        name: selectedWatchlist?.name,
        lastmodified: selectedWatchlist?.lastmodified,
        isdefault: selectedWatchlist?.isdefault,
        scrips,
      };

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.updatePriceView,
        body,
        { headers: getStandardApiHeaders() }
      );

      if (response.status === 200) {
        console.log(scrips);
        getPriceView();
        // setWatchlist(scrips);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAddScripLoading(false);
    }
  }

  const handleTabChange = (e) => {
    setActiveIndex(e.index);
    console.log("Selected tab:", e.index);
  };

  // for storing values in form of label and values and original items in arr
  const formatDropdownOptions = (watchlist) => {
    const arr = watchlist.map((item) => ({
      label: `${item.name.toUpperCase()} (${item.scrips.length})`,
      value: item.name,
      item: item,
    }));
    setArr(arr);
    return arr;
  };

  async function removeScripToWatchlist(obj) {
    console.log(obj);
    try {
      setIsAddScripLoading(true);
      const del = `${Exchanges[obj.exchange]}${obj.token}`;
      let scrips = selectedWatchlist?.scrips?.map(
        (m) => `${Exchanges[m.exchange]}${m.token}`
      );
      scrips = scrips.filter((m) => m !== del);

      const body = {
        client_id: getClientID(),
        name: selectedWatchlist?.name,
        lastmodified: selectedWatchlist?.lastmodified,
        isdefault: selectedWatchlist?.isdefault,
        scrips,
      };

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.updatePriceView,
        body,
        { headers: getStandardApiHeaders() }
      );

      if (response.status === 200) {
        console.log("done done");
        getPriceView();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAddScripLoading(false);
    }
  }

  async function getPriceView() {
    try {
      setIsPvLoading(true);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.priceview,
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
          setWatchlist(response.data);
          setSelectedWatchlist(response.data.filter((f) => f.isdefault).at(0));
          console.log(response.data);
          const dropdownItems = formatDropdownOptions(response.data);
          setOptions(dropdownItems);
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsPvLoading(false);
    }
  }

  async function getSearchResults() {
    if (search.length > 2) {
      try {
        setIsLoading(true);

        const response = await axios.post(
          apiBaseUrl + ApiEndpoints.scripSearch,
          {},
          {
            headers: getStandardApiHeaders(),
            params: {
              searchString: search.toUpperCase(),
              genre: activeIndex + 1,
            },
          }
        );

        setStocks(response.data);
      } catch (error) {
        console.log("Error", error);
      } finally {
        setIsLoading(false);
      }
    } else {
      setStocks([]);
      if (search.length == 0) {
        setIsSearchFocused(false);
      } else {
        setIsSearchFocused(true);
      }
    }
  }

  useEffect(() => {
    getPriceView();
  }, []);

  useEffect(() => {
    getSearchResults();
  }, [search, activeIndex]);

  const items = [
    { label: "EQUITIES" },
    { label: "DERIVATIVES" },
    { label: "CURRENCY" },
    { label: "COMMODITIES" },
  ];

  return (
    <div className="w-full h-full">
      <div className="relative w-full mb-4">
        <input
          id="asdasd"
          type="text"
          autoComplete="off"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
          }}
          // onBlur={() => {
          //   if (search.trim() === "") {
          //     setIsSearchFocused(false);
          //   }
          // }}
          onFocus={() => setIsSearchFocused(true)}
          placeholder="Search stock..."
          className="border p-2 w-full rounded pr-8"
        />

        {isSearchFocused && (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
            onClick={() => {
              setSearch("");
              setIsSearchFocused(false);
            }}
          >
            ✕
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 max-h-full gutter overflow-y-auto">
        {isSearchFocused && (
          <div className="card mb-3">
            <TabMenu
              model={items}
              activeIndex={activeIndex}
              onTabChange={handleTabChange}
            />
          </div>
        )}
        {search.length <= 2 && isSearchFocused ? (
          <div>
            <p>Search & Add Scrip</p>
            <p>Eg: RELIANCE or LT FOODS.</p>
          </div>
        ) : null}

        {search.length > 2 &&
        isSearchFocused &&
        stocks.length === 0 &&
        !isLoading ? (
          <div>
            <p>{search} Not found</p>
          </div>
        ) : null}

        {isLoading
          ? new Array(6).fill("*").map((_, i) => (
              <div
                className="flex p-2 w-full h-full border rounded bg-gray-200 justify-between items-center animate-pulse"
                key={i}
              >
                <div className="flex flex-col space-y-1 w-full justify-center items-start">
                  <span className="w-[103px] bg-gray-300 rounded h-6" />
                  <span className="w-[103px] bg-gray-300 rounded h-5" />
                </div>
                <div className="flex w-full h-full bg-gray-300 justify-end items-center"></div>
              </div>
            ))
          : stocks.map((m, i) => {
              const isPresent = selectedWatchlist.scrips.some(
                (scrip) => scrip.name === m.name
              );
              return (
                <div
                  key={i}
                  className="border p-2 rounded flex justify-between mb-1 items-center bg-white"
                >
                  <div>
                    <div className="font-semibold">{m.symbol}</div>
                    <div className="text-sm text-gray-600">
                      {m?.name || "Loading..."}
                    </div>
                  </div>

                  <Button
                    loading={isAddScripLoading}
                    size="small"
                    icon={
                      isPresent
                        ? "pi pi-times text-red-600"
                        : "pi pi-plus text-blue-1000"
                    }
                    className="p-button-sm font-extrabold"
                    onClick={() => {
                      isPresent
                        ? removeScripToWatchlist(m)
                        : addScripToWatchlist(m);
                    }}
                    tooltip={
                      isPresent ? "Remove from Watchlist" : "Add to Watchlist"
                    }
                    style={{ fontSize: "12px", padding: "4px 8px" }}
                  />
                </div>
              );
            })}
      </div>

      {!isSearchFocused ? (
        watchlist.length === 0 ? (
          <p>No stocks in watchlist.</p>
        ) : (
          <Watchlistt />
        )
      ) : null}
    </div>
  );
}

// {isOrderBoxOpen && (
//   <Dialog
//     header={uiHeader()}
//     visible={isOrderBoxOpen}
//     style={{ width: "50vw" }}
//     onHide={() => setSelectedScrip({})}
//   >
//     <OrderForm m={selectedScrip} unmount={() => setSelectedScrip({})} />
//   </Dialog>
// )}
