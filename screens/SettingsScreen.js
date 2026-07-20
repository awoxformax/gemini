import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Switch, TouchableOpacity, ActivityIndicator } from "react-native";
import { useTheme } from "@/App/ThemeContext";
import { useNavigation } from "@react-navigation/native";
import { useLanguage } from "@/LanguageContext";

export default function SettingsScreen() {
  const navigation = useNavigation(); 
  const [count, setCount] = useState(0);

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setCount(current);
      if (current >= 100) {
        clearInterval(interval);
      }
    }, 20); 

    return () => clearInterval(interval);
  }, []);

  const { theme, toggleTheme } = useTheme();
  const { colors, mode } = theme;
  const { t } = useLanguage();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}> 
      <Text style={[styles.title, { color: colors.text }]}> 
        {t.darkMode}
      </Text>

      <Switch
        value={mode === "dark"}
        onValueChange={toggleTheme}
        trackColor={{ false: "#767577", true: colors.primary }}
        thumbColor={mode === "dark" ? "#f4f3f4" : "#f4f3f4"}
        ios_backgroundColor="#3e3e3e"
      />

      <TouchableOpacity
  style={styles.languageButton}
  onPress={() => navigation.navigate("Language")}
>
  <Text style={[styles.languageText, { color: colors.text }]}>{t?.language}</Text>

  {count < 100 ? (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <ActivityIndicator size="small" color="red" />
      <Text style={{ color: "red" }}>{count}%</Text>
    </View>
  ) : (
    <Text style={{ color: "green", fontWeight: "bold" }}>100% Tamamlandı</Text>
  )}
</TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  languageButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
  },
  languageText: {
    fontSize: 16,
    fontWeight: "500",
  },
});