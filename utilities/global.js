import {
  AdvancePermissions,
  Exchanges,
  MarketMoversModules,
  NewsModules,
  ProductIds,
} from "./../utilities/constants";
import Cookies from "js-cookie";
import { toast } from "react-toastify";

const crypto = require("crypto");
const { v5: uuidv5 } = require("uuid");
const { v4: uuidv4 } = require("uuid");

const xorKey = "123456789012";

export let objUser = {
  user_id: "",
  authentication_code: 0,
  password_expires_on: "",
  failed_attempts: 0,
  max_attempts: 0,
  otp: "",
  exchanges_allowed: 0,
  products_allowed: 0,
  permissions: 0,
  name: "",
  branch: "00",
  flags: "",
  sip_exchanges_allowed: 0,
  sip_equity_products: 0,
  sip_derivative_products: 0,
  sip_max_per_client: 0,
};

const doXorEncryption = (text) => {
  try {
    const input = String(text);
    let result = "";

    for (let i = 0; i < input.length; ++i) {
      result += String.fromCharCode(
        input.charCodeAt(i) ^ xorKey.charCodeAt(i % xorKey.length)
      );
    }

    return btoa(result);
  } catch (error) {
    console.log(error);
    return "";
  }
};

export const getTodaysProfitAndLossInPercentage = (close, ltp) => {
  return ((ltp - close) / close) * 100;
};

export const getTodaysProfitAndLossInRupees = (
  buyPrice,
  close,
  ltp,
  quantity
) => {
  let value = 0;

  if (ltp == 0) {
    value = 0;
  } else {
    if (close == 0) {
      if (buyPrice == 0) {
        value = 0;
      } else {
        value = (ltp - buyPrice) * quantity;
      }
    } else {
      value = (ltp - close) * quantity;
    }
  }

  return value;
};

export const getOverallProfitAndLoss = (
  buyQuantity,
  buyValue,
  ltp,
  sellQuantity,
  sellValue,
  valueMultiplier
) => {
  if (ltp == 0) {
    return sellValue - buyValue;
  } else {
    return (
      sellValue -
      buyValue +
      (buyQuantity - sellQuantity) * ltp * valueMultiplier
    );
  }
};

export const getHoldingsPlInPercentage = (invested, ltp, plInRupees) => {
  if (ltp == 0) {
    return 0;
  } else if (invested == 0) {
    return 100;
  } else {
    return Number((plInRupees / invested) * 100).toFixed(2);
  }
};

export const getHoldingsPlInRupees = (currentValue, invested) => {
  return currentValue - invested;
};

export const getHoldingsTodaysPlInRupees = (close, ltp, quantity) => {
  return (ltp - close) * quantity;
};

export const getHoldingsCurrentValue = (
  collateralQuantity,
  invested,
  ltp,
  quantity,
  todaysSoldQuantity
) => {
  if (ltp == "") {
    return invested;
  } else {
    if (ltp == 0) {
      return 0;
    } else {
      const _quantity = parseInt(quantity) + parseInt(collateralQuantity);

      return ltp * _quantity - todaysSoldQuantity;
    }
  }
};

export const getHeadersByView = (view) => {
  switch (view) {
    case MarketMoversModules.topGainers.id:
    case MarketMoversModules.topLosers.id:
    case MarketMoversModules.ActiveByVolume.id:
    case MarketMoversModules.ActiveByValue.id:
    case MarketMoversModules.High52w.id:
    case MarketMoversModules.Low52w.id:
      return ["Symbol", "Price", "Change (₹)", "Change (%)", "Volume"];
  }
};

export const getHeadersByViewNews = (view) => {
  switch (view) {
    case NewsModules.hotStocks:
    case NewsModules.openingBell:
    case NewsModules.closingBell:
    case NewsModules.corporateNews:
    case NewsModules.economy:
    case NewsModules.globalMarkets:
    case NewsModules.derivatives:
    case NewsModules.commodity:
      return [
        "HotStocks",
        "Opening Bell",
        "Closing Bell",
        "Corporate News",
        "Economy",
        "Global Markets",
        "Derivatives",
        "Commodity",
      ];
  }
};

export const trimInnerSpace = (value) => {
  return String(value).replace(/\s/g, "");
};

export const INSTRUMENTS = Object.freeze({
  com: "COM",
  debentures: "DEBENTURES",
  equities: "EQUITIES",
  futcom: "FUTCOM",
  futcur: "FUTCUR",
  futidx: "FUTIDX",
  futstk: "FUTSTK",
  gsec: "GSEC",
  index: "INDEX",
  optcom: "OPTCOM",
  optcur: "OPTCUR",
  optfut: "OPTFUT",
  optidx: "OPTIDX",
  optstk: "OPTSTK",
  preferences: "PREFERENCES",
  undcur: "UNDCUR",
  warrants: "WARRANTS",
});

export const getMarketMoversIndexByName = (marketMover) => {
  switch (marketMover) {
    case MarketMoversModules.topGainers.label:
      return 1;
    case MarketMoversModules.topLosers.label:
      return 2;
    case MarketMoversModules.activeByVolume.label:
      return 3;
    case MarketMoversModules.activeByValue.label:
      return 4;
    case MarketMoversModules.high52w.label:
      return 5;
    case MarketMoversModules.low52w.label:
      return 6;
    default:
      return 1;
  }
};

export const getHoldingsInvested = (buyPrice, position, todaysSoldQuantity) => {
  if (buyPrice == "") {
    return 0;
  } else {
    return parseFloat(buyPrice) * (position - todaysSoldQuantity);
  }
};

export const getDecimalByExchange = (exchange) => {
  if (exchange == Exchanges[16] || exchange == Exchanges[128]) {
    return 4;
  } else {
    return 2;
  }
};

export const divideLtpByExchange = (exchange, value) => {
  if (exchange == Exchanges[16] || exchange == Exchanges[128]) {
    return value / 10000;
  } else {
    return value / 100;
  }
};

export const getChangeInPercentage = (ltp, close) => {
  if (ltp == 0 || close == 0) {
    return 0.0;
  } else {
    return Number(((ltp - close) / close) * 100).toFixed(2);
  }
};

export const getChangeInRupees = (exchange, ltp, close) => {
  if (ltp == 0 || close == 0) {
    return 0.0;
  } else {
    return Number(ltp - close).toFixed(getDecimalByExchange(exchange));
  }
};

export const divideLtpByExchangeInCrore = (exchange, value) => {
  if (exchange == Exchanges[16] || exchange == Exchanges[128]) {
    return value / 10000000;
  } else if (exchange == Exchanges[512]) {
    return value / 10000;
  } else {
    return value / 100;
  }
};

export const isProductionEnvironment = process.env.NODE_ENV === "production";
export let apiBaseUrl = "https://mmapi.saral-info.com:26001/MoneyMakerApi/v1/";
export let websocketUrl = "wss://mmapi.saral-info.com:26004/apitoken=";

let secureCookieOptions = {
  secure: isProductionEnvironment,
  sameSite: "Strict",
};

export const getIndiceNameByTokenId = (tokenId) => {
  switch (tokenId) {
    case `${Exchanges[4]}-21000007`:
      return `BANKEX`;
    case `${Exchanges[4]}-21000002`:
      return `BSE 100`;
    case `${Exchanges[4]}-21000003`:
      return `BSE 200`;
    case `${Exchanges[4]}-21000004`:
      return `BSE 500`;
    case `${Exchanges[4]}-21000010`:
      return `BSE IPO`;
    case `${Exchanges[4]}-21000005`:
      return `BSE PSU`;
    case `${Exchanges[4]}-21000029`:
      return `BSE Auto`;
    case `${Exchanges[4]}-21000030`:
      return `BSE CD`;
    case `${Exchanges[4]}-21000031`:
      return `BSE CG`;
    case `${Exchanges[4]}-21000032`:
      return `BSE HC`;
    case `${Exchanges[4]}-21000033`:
      return `BSE METAL`;
    case `${Exchanges[4]}-21000034`:
      return `BSE OIL GAS`;
    case `${Exchanges[1]}-24000028`:
      return `India VIX`;
    case `${Exchanges[4]}-21000008`:
      return `MIDCAP`;
    case `${Exchanges[1]}-24000007`:
      return `Nifty 100`;
    case `${Exchanges[1]}-24000018`:
      return `Nifty 200`;
    case `${Exchanges[1]}26000`:
      return `Nifty 50`;
    case `${Exchanges[1]}-24000006`:
      return `Nifty 500`;
    case `${Exchanges[1]}-24000020`:
      return `Nifty Auto`;
    case `${Exchanges[1]}26009`:
      return `Nifty Bank`;
    case `${Exchanges[1]}-24000026`:
      return `Nifty Commodities`;
    case `${Exchanges[1]}-24000025`:
      return `Nifty Consumption`;
    case `${Exchanges[1]}-24000027`:
      return `Nifty Div Opps 50`;
    case `${Exchanges[1]}-24000009`:
      return `Nifty Energy`;
    case `${Exchanges[1]}26037`:
      return `Nifty Fin Service`;
    case `${Exchanges[1]}-24000011`:
      return `Nifty FMCG`;
    case `${Exchanges[1]}26019`:
      return `Nifty Infra`;
    case `${Exchanges[1]}26008`:
      return `Nifty IT`;
    case `${Exchanges[1]}-24000022`:
      return `Nifty Media`;
    case `${Exchanges[1]}-24000023`:
      return `Nifty Metal`;
    case `${Exchanges[1]}-24000005`:
      return `Nifty Midcap 100`;
    case `${Exchanges[1]}26014`:
      return `Nifty Midcap 50`;
    case `${Exchanges[1]}26074`:
      return `Nifty Mid Select`;
    case `${Exchanges[1]}-24000013`:
      return `Nifty MNC`;
    case `${Exchanges[1]}-24000003`:
      return `Nifty Next 50`;
    case `${Exchanges[1]}-24000014`:
      return `Nifty Pharma`;
    case `${Exchanges[1]}26024`:
      return `Nifty PSE`;
    case `${Exchanges[1]}-24000016`:
      return `Nifty PSU Bank`;
    case `${Exchanges[1]}-24000024`:
      return `Nifty Realty`;
    case `${Exchanges[1]}-24000017`:
      return `Nifty Serv Sector`;
    case `${Exchanges[1]}-24000019`:
      return `Nifty Small 100`;
    case `${Exchanges[4]}-21000001`:
      return `SENSEX`;
    case `${Exchanges[4]}-21000009`:
      return `SMLCAP`;
    case `${Exchanges[4]}-21000006`:
      return `TECK`;
  }
};

const applySaltToCharacters = (code) => {
  // Convert the salt into character codes
  const saltChars = Array.from("salt").map((char) => char.charCodeAt(0));
  // Apply XOR between the code and each salt character code
  return saltChars.reduce((total, saltCode) => total ^ saltCode, code);
};

export const extractOnlyNumbers = (payload) => {
  return Number(String(payload).replace(/[^0-9-]/g, ""));
};

export const extractOnlyStrings = (value) => {
  return String(value).replace(/[^a-zA-Z]/g, "");
};

export const convertByteArrayToLong = (byteArray) => {
  let value = 0;

  for (let i = byteArray.length - 1; i >= 0; i--) {
    value = (value << 8) | byteArray[i];
  }

  return value;
};

export const getTheme = () => {
  return Storages.Cookie.get("Mode") ?? "light";
};

export const getBlackWhiteColourByTheme = () => {
  return getTheme() === "light" ? "#000000" : "#FFFFFF";
};

export const convertByteArrayToString = (byteArray) => {
  let result = "";

  for (let i = 0; i < byteArray.byteLength; i++) {
    result += String.fromCharCode(byteArray[i]);
  }

  return result;
};

const obfuscate = (text) => {
  if (text) {
    return Array.from(text)
      .map((char) => char.charCodeAt(0)) // Convert each character to its Unicode code point
      .map(applySaltToCharacters) // Apply salt to each code point
      .map((code) => Number(code).toString(16).padStart(2, "0")) // Convert code point to hex and pad to 2 digits
      .join(""); // Join all hex values into a single string
  }
};

const deObfuscate = (obfuscated) => {
  return String(obfuscated)
    .match(/.{1,2}/g) // Split the obfuscated string into pairs of hex digits
    .map((hex) => parseInt(hex, 16)) // Convert hex to decimal code point
    .map(applySaltToCharacters) // Apply salt to each code point
    .map((code) => String.fromCharCode(code)) // Convert code point back to character
    .join(""); // Join all characters into a single string
};

function doRsa2048Encryption(payload) {
  let result = "";

  try {
    let publicKey = Storages.Local.get("Pbck");

    if (publicKey) {
      publicKey = `-----BEGIN PUBLIC KEY-----${publicKey}-----END PUBLIC KEY-----`;

      const encrypted = crypto.publicEncrypt(
        {
          key: publicKey,
          padding: crypto.constants.RSA_PKCS1_PADDING,
        },
        Buffer.from(payload)
      );

      result = encrypted.toString("base64");
    }
  } catch (error) {
    console.error(error, "Login");
  }

  return result;
}

export const thousandSeparator = (value) => {
  return new Intl.NumberFormat("en-IN").format(value);
};

export function setAuthenticationCookies(apiObject, body, userId, source) {
  const password = source == "index" ? body?.password : body?.new_password;
  const verificationCode =
    source == "index" ? body?.verification_code : body?.new_verification;
  const jwt = String(apiObject?.headers?.authorization).replace("Bearer ", "");
  const obfuscatedJwt = obfuscate(jwt);

  Storages.Cookie.set("Ac", apiObject?.data?.authentication_code);
  Storages.Cookie.set("Eui", userId);
  Storages.Cookie.set("Epw", password);
  Storages.Cookie.set("Evc", verificationCode);
  Storages.Cookie.set("UserFullName", apiObject?.data?.name);
  Storages.Cookie.set("Token", obfuscatedJwt);
}

export function getClientID() {
  return Storages.Cookie.get("Eui");
}

function getAdvancePermissions(flag) {
  const array = [];

  Object.values(AdvancePermissions).forEach((permission) => {
    if ((permission.value & BigInt(flag)) == permission.value) {
      array.push(permission.name);
    }
  });

  return array;
}

const getAllowedExchanges = (flag, m = 15) => {
  const array = [];
  const binaryFlag = flag
    ?.toString(2)
    ?.padStart(m.toString(2).length, "0")
    ?.split("")
    ?.reverse()
    ?.join("");

  let index = 0;

  for (const char of binaryFlag?.split("")) {
    if (char === "1") {
      const value = Exchanges[Math.pow(2, index)];
      array.push(value);
    }

    index += 1;
  }

  return array;
};

const getAllowedProducts = (flag, m = 15) => {
  const products = [];
  const binaryFlag = flag
    ?.toString(2)
    ?.padStart(m.toString(2).length, "0")
    ?.split("")
    ?.reverse()
    ?.join("");

  let index = 0;

  for (const char of binaryFlag?.split("")) {
    if (char === "1") {
      const value = ProductIds[Math.pow(2, index)];
      products.push(value);
    }

    index += 1;
  }

  return products;
};

export function getAuthenticationBody(
  authenticationType,
  userId,
  password,
  verificationCode,
  newPassword,
  newVerificationCode,
  panOrMobileNumber
) {
  return {
    authentication_type: authenticationType,
    user_id: doXorEncryption(userId),
    password: doXorEncryption(password),
    verification_code: doXorEncryption(verificationCode),
    new_password: newPassword,
    new_verification: newVerificationCode,
    pan_mobile: panOrMobileNumber,
    require_otp: 0,
    device_unique_id: "",
    platform: 3,
  };
}

export function getJwt() {
  return deObfuscate(Storages.Cookie.get("Token"));
}

export function getStandardApiHeaders() {
  return {
    Authorization: "Bearer " + getJwt(),
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
    Expires: "0",
  };
}

const getApiEndpoints = () => {
  return {
    acquisitions: `${apiBaseUrl}${API_ENDPOINTS.acquisitions}`,
    adminMessages: `${apiBaseUrl}${API_ENDPOINTS.adminMessages}`,
    allNews: `${apiBaseUrl}${API_ENDPOINTS.allNews}`,
    allOrders: `${apiBaseUrl}${API_ENDPOINTS.allOrders}`,
    annualIncomeStatement: `${apiBaseUrl}${API_ENDPOINTS.annualIncomeStatement}`,
    atomParameters: `${apiBaseUrl}${API_ENDPOINTS.atomParameters}`,
    atomRequest: `${apiBaseUrl}${API_ENDPOINTS.atomRequest}`,
    authentication2: `${apiBaseUrl}${
      flavourValues.enableAuthentication3
        ? API_ENDPOINTS.authentication3
        : API_ENDPOINTS.authentication2
    }`,
    authentication: `${apiBaseUrl}${API_ENDPOINTS.authentication}`,
    availableLedgerBalance: `${apiBaseUrl}${API_ENDPOINTS.availableLedgerBalance}`,
    balanceSheet: `${apiBaseUrl}${API_ENDPOINTS.balanceSheet}`,
    basket: `${apiBaseUrl}${API_ENDPOINTS.basket}`,
    baskets: `${apiBaseUrl}${API_ENDPOINTS.baskets}`,
    blockDeals: `${apiBaseUrl}${API_ENDPOINTS.blockDeals}`,
    blockUser: `${apiBaseUrl}${API_ENDPOINTS.blockUser}`,
    bonusAndRightsIssues: `${apiBaseUrl}${API_ENDPOINTS.bonusAndRightsIssues}`,
    bridgeConnection: `${flavourValues.bridgeProtocol}://${flavourValues.bridgeDomain}:${flavourValues.bridgePort}/Connections`,
    bulkDeals: `${apiBaseUrl}${API_ENDPOINTS.bulkDeals}`,
    cancelGttOrder: `${apiBaseUrl}${API_ENDPOINTS.cancelGttOrder}`,
    cancelOrder: `${apiBaseUrl}${API_ENDPOINTS.cancelOrder}`,
    cancelPayouts: `${apiBaseUrl}${API_ENDPOINTS.cancelPayouts}`,
    cancelSipOrder: `${apiBaseUrl}${API_ENDPOINTS.cancelSipOrder}`,
    cashFlow: `${apiBaseUrl}${API_ENDPOINTS.cashFlow}`,
    chartData: `${apiBaseUrl}${API_ENDPOINTS.chartData}`,
    companyNews: `${apiBaseUrl}${API_ENDPOINTS.companyNews}`,
    completedOrders: `${apiBaseUrl}${API_ENDPOINTS.completedOrders}`,
    costs: `${apiBaseUrl}${API_ENDPOINTS.costs}`,
    createBasket: `${apiBaseUrl}${API_ENDPOINTS.createBasket}`,
    dailyPositions: `${apiBaseUrl}${API_ENDPOINTS.dailyPositions}`,
    deleteBasket: `${apiBaseUrl}${API_ENDPOINTS.deleteBasket}`,
    deletePriceView: `${apiBaseUrl}${API_ENDPOINTS.deletePriceView}`,
    dividentDetails: `${apiBaseUrl}${API_ENDPOINTS.dividentDetails}`,
    edisRequest: `${apiBaseUrl}${API_ENDPOINTS.edisRequest}`,
    edisTpinGeneration: `${apiBaseUrl}${API_ENDPOINTS.edisTpinGeneration}`,
    errorLogger: `${url}/api/logger`,
    exchangeMessages: `${apiBaseUrl}${API_ENDPOINTS.exchangeMessages}`,
    exchangeStatus: `${apiBaseUrl}${API_ENDPOINTS.exchangeStatus}`,
    executeBasket: `${apiBaseUrl}${API_ENDPOINTS.executeBasket}`,
    executeStrategy: `${apiBaseUrl}${API_ENDPOINTS.executeStrategy}`,
    exposures: `${apiBaseUrl}${API_ENDPOINTS.exposures}`,
    fiiDiiData: `${apiBaseUrl}${API_ENDPOINTS.fiiDiiData}`,
    forcedAdminMessages: `${apiBaseUrl}${API_ENDPOINTS.forcedAdminMessages}`,
    futures: `${apiBaseUrl}${API_ENDPOINTS.futures}`,
    getAllWebClientSetting: `${apiBaseUrl}${API_ENDPOINTS.getAllWebClientSetting}`,
    getGuestDetails: `${url}/api/getGuestDetails`,
    getWebClientSetting: `${apiBaseUrl}${API_ENDPOINTS.getWebClientSetting}`,
    groupNetPositions: `${apiBaseUrl}${API_ENDPOINTS.groupNetPositions}`,
    groupOrderBook: `${apiBaseUrl}${API_ENDPOINTS.groupOrderBook}`,
    groupTradeBook: `${apiBaseUrl}${API_ENDPOINTS.groupTradeBook}`,
    gttOrderBook: `${apiBaseUrl}${API_ENDPOINTS.gttOrderBook}`,
    guestRegistration: `${apiBaseUrl}${API_ENDPOINTS.guestRegistration}`,
    handleGuestOtp: `${url}/api/handleGuestOtp`,
    handleOtp: `${url}/api/handleOtp`,
    holdings: `${apiBaseUrl}${API_ENDPOINTS.holdings}`,
    indexPriceViews: `${apiBaseUrl}${API_ENDPOINTS.indexPriceViews}`,
    insiderDeals: `${apiBaseUrl}${API_ENDPOINTS.insiderDeals}`,
    ipoBestPerformers: `${apiBaseUrl}${API_ENDPOINTS.ipoBestPerformers}`,
    ipoIssues: `${apiBaseUrl}${API_ENDPOINTS.ipoIssues}`,
    ipoListings: `${apiBaseUrl}${API_ENDPOINTS.ipoListings}`,
    key: `${apiBaseUrl}${API_ENDPOINTS.key}`,
    logout: `${apiBaseUrl}${API_ENDPOINTS.logout}`,
    margins: `${apiBaseUrl}${API_ENDPOINTS.margins}`,
    modifyGttOrder: `${apiBaseUrl}${API_ENDPOINTS.modifyGttOrder}`,
    modifyOrder: `${apiBaseUrl}${API_ENDPOINTS.modifyOrder}`,
    modifyProduct: `${apiBaseUrl}${API_ENDPOINTS.modifyProduct}`,
    modifySipOrder: `${apiBaseUrl}${API_ENDPOINTS.modifySipOrder}`,
    netPositions: `${apiBaseUrl}${API_ENDPOINTS.netPositions}`,
    newGttOrder: `${apiBaseUrl}${API_ENDPOINTS.newGttOrder}`,
    newOrder: `${apiBaseUrl}${API_ENDPOINTS.newOrder}`,
    newSipOrder: `${apiBaseUrl}${API_ENDPOINTS.newSipOrder}`,
    openPositions: `${apiBaseUrl}${API_ENDPOINTS.openPositions}`,
    optionChain: `${apiBaseUrl}${API_ENDPOINTS.optionChain}`,
    optionData: `${apiBaseUrl}${API_ENDPOINTS.optionData}`,
    optionStrategies: `${apiBaseUrl}${API_ENDPOINTS.optionStrategies}`,
    optionStrategy: `${apiBaseUrl}${API_ENDPOINTS.optionStrategy}`,
    pauseSipOrder: `${apiBaseUrl}${API_ENDPOINTS.pauseSipOrder}`,
    payoutRequest: `${apiBaseUrl}${API_ENDPOINTS.payoutRequest}`,
    pendingOrders: `${apiBaseUrl}${API_ENDPOINTS.pendingOrders}`,
    pledgeAvailability: `${apiBaseUrl}${API_ENDPOINTS.pledgeAvailability}`,
    pledgeScrips: `${apiBaseUrl}${API_ENDPOINTS.pledgeScrips}`,
    priceview: `${apiBaseUrl}${API_ENDPOINTS.priceview}`,
    quartelyIncomeStatement: `${apiBaseUrl}${API_ENDPOINTS.quartelyIncomeStatement}`,
    ratios: `${apiBaseUrl}${API_ENDPOINTS.ratios}`,
    razorpayCheckout2: `${apiBaseUrl}${API_ENDPOINTS.razorpayCheckout2}`,
    razorpayCheckout: `${apiBaseUrl}${API_ENDPOINTS.razorpayCheckout}`,
    razorpayParameters: `${apiBaseUrl}${API_ENDPOINTS.razorpayParameters}`,
    registerMessagingToken: `${apiBaseUrl}${API_ENDPOINTS.registerMessagingToken}`,
    replaceBasket: `${apiBaseUrl}${API_ENDPOINTS.replaceBasket}`,
    researchCalls: `${apiBaseUrl}${API_ENDPOINTS.researchCalls}`,
    researchCallsForScrip: `${apiBaseUrl}${API_ENDPOINTS.researchCallsForScrip}`,
    resultsCalendar: `${apiBaseUrl}${API_ENDPOINTS.resultsCalendar}`,
    scripDetails: `${apiBaseUrl}${API_ENDPOINTS.scripDetails}`,
    scripSearch: `${apiBaseUrl}${API_ENDPOINTS.scripSearch}`,
    shahInvestorsPurchaseList:
      "https://saralboapi.sihlnettrade.com:7786/StockDetails/getPurchaseList",
    sipHistory: `${apiBaseUrl}${API_ENDPOINTS.sipHistory}`,
    sipOrders: `${apiBaseUrl}${API_ENDPOINTS.sipOrders}`,
    strategyPositionsSummary: `${apiBaseUrl}${API_ENDPOINTS.strategyPositionsSummary}`,
    subscribeToFirebaseTopics: `${url}/api/subscribeFirebaseTopics`,
    technicalAnalysisData: `${apiBaseUrl}${API_ENDPOINTS.technicalAnalysisData}`,
    tokenMargins: `${apiBaseUrl}${API_ENDPOINTS.tokenMargins}`,
    toppers: `${apiBaseUrl}${API_ENDPOINTS.toppers}`,
    tradebook: `${apiBaseUrl}${API_ENDPOINTS.tradebook}`,
    tradeXKeys: `${apiBaseUrl}${API_ENDPOINTS.tradeXKeys}`,
    updateDefaultPriceView: `${apiBaseUrl}${API_ENDPOINTS.updateDefaultPriceView}`,
    updateMultipleSettings: `${apiBaseUrl}${API_ENDPOINTS.updateMultipleSettings}`,
    updatePriceView: `${apiBaseUrl}${API_ENDPOINTS.updatePriceView}`,
    updateWebClientSetting: `${apiBaseUrl}${API_ENDPOINTS.updateWebClientSetting}`,
    validate: `${apiBaseUrl}${API_ENDPOINTS.validate}`,
    validateTokenNumber: `${apiBaseUrl}${API_ENDPOINTS.validateTokenNumber}`,
    visitors: `${url}/api/handleHeads`,
    yesBanks: `${apiBaseUrl}${API_ENDPOINTS.yesBanks}`,
  };
};

function handleAppInstallationId() {
  const appInstallationId = Storages.Local.get("Aiid");

  if (!appInstallationId) {
    const myNameSpace = uuidv4();
    const uuid = uuidv5("saral", myNameSpace);

    Storages.Local.set("Aiid", uuid);
    return uuid;
  }

  return appInstallationId;
}

export function setAndGetAuthenticationData(apiObject) {
  let proceedFurther = true;

  // We use the below function to check which exchanges are allowed
  const exchangesAllowed = getAllowedExchanges(apiObject?.exchanges_allowed);

  if (exchangesAllowed.length == 0) {
    if (apiObject?.flags != 2) {
      toast.error("You are not allowed to login.");
      proceedFurther = false;
    }
  } else {
    Storages.Local.set("Authentication", JSON.stringify(apiObject));

    // We use the below function to check which products are allowed
    const productsAllowed = getAllowedProducts(apiObject?.products_allowed);

    // We use the below function to check for advanced permissions
    const advancedPermissions = getAdvancePermissions(apiObject?.permissions);

    // We store the advanced permissions, allowed exchanges and products to localStorages in encrypted form
    // For its usage inside dashboard view for other purposes
    Storages.Local.set(
      "AdvancePermissions",
      JSON.stringify(advancedPermissions)
    );

    objUser = apiObject;
    Storages.Local.set("AllowedExchanges", JSON.stringify(exchangesAllowed));
    Storages.Local.set("AllowedProducts", JSON.stringify(productsAllowed));
  }

  return { exchangesAllowed, proceedFurther };
}

export function setUserInfo() {
  const lsAuth = Storages.Local.get("Authentication");

  if (lsAuth) {
    const objAuth = JSON.parse(lsAuth);

    if (typeof objAuth === "object" && Object.keys(objAuth).length) {
      objUser = objAuth;
    }
  }
}

export const Storages = {
  Cookie: {
    get: (key) => {
      const cookie = Cookies.get(`ckMmw${key}`);

      if (key == "Eui") {
        return cookie;
      }

      return cookie ? deObfuscate(cookie) : undefined;
    },
    removeAll: () => {
      const revisedList = Object.keys(Cookies.get()).filter((f) => {
        if (
          f.startsWith("ckMmw") ||
          f.startsWith("mmw") ||
          f.startsWith("mmw_")
        ) {
          if (
            ["ckMmwActiveView", "ckMmwBuild"].includes(f) ||
            f.startsWith("ckMmwForcedAdminMessageTimestamp")
          ) {
            return false;
          }
          return true;
        }
        return false;
      });

      // Remove cookies in the revised list
      revisedList.forEach((fe) => Cookies.remove(fe, secureCookieOptions));
    },
    remove: (key) => Cookies.remove(`ckMmw${key}`, secureCookieOptions),
    removeMultiple: (keys = []) => {
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        Cookies.remove("ckMmw" + key, secureCookieOptions);
      }
    },
    set: (key, value) => {
      let _value = value;

      if (typeof value !== "string") {
        _value = String(value);
      }

      let finalValue = obfuscate(_value);

      if (key == "Eui") {
        finalValue = _value;
      }

      Cookies.set(`ckMmw${key}`, finalValue, secureCookieOptions);
    },
    setMultiple: (array = [{ key: "", value: "" }]) => {
      for (let i = 0; i < array.length; i++) {
        const { key, value } = array[i];

        let _value = value;
        if (typeof value !== "string") {
          _value = String(value);
        }

        let finalValue = obfuscate(_value);

        if (key === "Eui") {
          finalValue = _value;
        }

        Cookies.set("ckMmw" + key, finalValue, secureCookieOptions);
      }
    },
  },
  Local: {
    get: (key) => {
      // The question mark before "getItem" is to avoid pre-rendering error
      // That occurs when the "dataSource" variable is pre-rendered during build
      // In the index.js file of portfolio module. This should NOT be removed
      const doesExist = globalThis.localStorage?.getItem(`lsMmw${key}`);
      return doesExist ? deObfuscate(doesExist) : null;
    },
    removeAll: () => {
      Object.keys(globalThis.localStorage)
        .filter(
          (key) =>
            (key.startsWith("lsMmw") || key.startsWith("mmw_")) &&
            key != "lsMmwFcmToken"
        )
        .forEach((key) => globalThis.localStorage.removeItem(key));
    },
    remove: (key) => globalThis.localStorage.removeItem(`lsMmw${key}`),
    set: (key, value) =>
      globalThis.localStorage.setItem(`lsMmw${key}`, obfuscate(value)),
  },
  Session: {
    get: (key) => {
      const doesExist = globalThis.sessionStorage.getItem(`ssMmw${key}`);
      return doesExist ? deObfuscate(doesExist) : null;
    },
    removeAll: () => {
      const isReloading = globalThis.sessionStorage.getItem("IsReloading");

      Object.keys(globalThis.sessionStorage)
        .filter((key) => key.startsWith("ssMmw") || key.startsWith("mmw_"))
        .forEach((key) => globalThis.sessionStorage.removeItem(key));

      if (isReloading) {
        globalThis.sessionStorage.setItem("IsReloading", isReloading);
      }
    },
    set: (key, value) => {
      let _value = value;

      if (typeof value !== "string") {
        _value = String(value);
      }

      globalThis.sessionStorage.setItem(`ssMmw${key}`, obfuscate(_value));
    },
  },
};
