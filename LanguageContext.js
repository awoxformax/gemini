import React, { createContext, useContext, useMemo, useState } from "react";

const LanguageContext = createContext(null);

const translations = {
  en: {
    settings: "Settings",
    darkMode: "Dark Mode",
    language: "Language",
    english: "English",
    azerbaijani: "Azerbaijani",
    Check: "Receipt",
    Analysis: "Analysis",
    App: "App",
    Choose: "Choose",
    from: "from",
    Gallery: "Gallery",
    Scanning: "Scanning",
    receipt: "receipt",
    Error: "Error",
    Code: "Code",
    Product: "Product",
    Price: "Price",
    Original: "Original",
    prices: "prices",
    avg: "avg",
    Discount: "Discount",
    price: "price",
    version: "Version",
    Average: "Average",
    Discounted: "Discounted",
    Language: "Language",
    Apptitle: "Check Analysis App",
    selectimage: "İmage kind of select",                                                      
    wherepickphoto: "Where from add to select photo",
    home: "Home",
    history: "History",
  },

  az: {
    settings: "Parametrlər",
    darkMode: "Qaranlıq rejim",
    language: "Dil",
    english: "İngilis dili",
    azerbaijani: "Azərbaycan dili",
    Check: "Qəbz",
    Analysis: "Analizi",
    App: "Tətbiq",
    Choose: "",
    history: "Tarixçə",
    home : "Ana səhifə",
    from: "",
    Gallery: "Qalereyadan seç",
    Scanning: "Qəbz Skan edilir",
    receipt: "",
    Error: "Xəta",
    Code: "Kod",
    Product: "Məhsul",
    Price: "Qiymət",
    Original: "Orijinal Qiymətlərin ortası",
    prices: "",
    avg: "",
    Discount: "Endirimli Qiymətlərin ortası",
    price: "",         
    selectimage: "Şəkil üçün üsul seç",                                                      
    wherepickphoto: "Haradan şəkili əlavə etmək istəyirsiniz",                                                                         
    Apptitle: "Qəbz Analiz programı",
    version: "Versiya",
    Average: "Orta",                            
    Discounted: "Endirilmli",
    Language: "Dil",
    count :" reqemler {count}"
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState("en");

  const t = useMemo(() => translations[language], [language]);

  const changeLanguage = (lang) => {
    setLanguage(lang);
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        t,
        changeLanguage,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }

  return context;
}