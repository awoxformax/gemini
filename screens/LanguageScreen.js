import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useLanguage } from "@/LanguageContext";
import { useTheme } from "@/App/ThemeContext";

export default function LanguageScreen() {
  const { language, changeLanguage, t } = useLanguage();
  const { theme } = useTheme();
  const { colors } = theme;

  const languages = [
    { code: "en", name: "English" },
    { code: "az", name: "Azərbaycan" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {t.language}
      </Text>

      <View style={styles.languageList}>
        {languages.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.languageOption,
              {
                backgroundColor:
                  language === lang.code ? colors.primary : colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={() => changeLanguage(lang.code)}
          >
            <Text
              style={[
                styles.languageName,
                {
                  color:
                    language === lang.code ? "#FFFFFF" : colors.text,
                },
              ]}
            >
              {lang.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 30,
  },
  languageList: {
    width: "100%",
    gap: 12,
  },
  languageOption: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: "center",
  },
  languageName: {
    fontSize: 16,
    fontWeight: "600",
  },
});