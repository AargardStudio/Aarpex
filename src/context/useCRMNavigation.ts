import { useState } from "react";
import type { NavView } from "./CRMContext";
import type { DateFilterRange } from "../types";

export function useCRMNavigation() {
  const [activeNav, setActiveNav] = useState<NavView>("Dashboard");
  const [settingsDeepLinkTab, setSettingsDeepLinkTab] = useState<string | null>(null);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [convertingLeadId, setConvertingLeadId] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateFilterRange>("This Year");
  return {
    activeNav, setActiveNav,
    settingsDeepLinkTab, setSettingsDeepLinkTab,
    selectedDealId, setSelectedDealId,
    selectedLeadId, setSelectedLeadId,
    convertingLeadId, setConvertingLeadId,
    dateRange, setDateRange
  };
}
